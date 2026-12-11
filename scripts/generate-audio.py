"""
Membuat seluruh audio berbahasa Indonesia untuk Peta Petualangan Membaca.

SUARA SEMENTARA: suara sintetis penutur asli Indonesia (id-ID-GadisNeural) dengan nada
dinaikkan agar ramah anak. Revisi klien (CR-06/CR-07) meminta suara anak berbahasa Indonesia
yang jelas tanpa logat Inggris, jadi suara "Emma" (aslinya berbahasa Inggris) tidak dipakai lagi.
Ganti dengan rekaman suara anak asli (dengan izin) dengan menimpa file bernama sama —
daftar lengkapnya dibuat otomatis di docs/RECORDING_LIST.md oleh script ini.
Naskah pemandu dibaca dari src/data/narration.json (sumber yang sama dengan teks di layar).
Hanya teks materi yang dikirim ke layanan TTS (tidak ada data siswa).
File hasil disimpan di public/audio/ sehingga aplikasi tetap berjalan offline.

Pemakaian:
    python -m pip install edge-tts
    python scripts/generate-audio.py            # buat file yang belum ada
    python scripts/generate-audio.py --force    # buat ulang semua
"""

import asyncio
import json
import pathlib
import sys

import edge_tts

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
AUDIO = ROOT_DIR / "public" / "audio"
NARRATION = json.loads((ROOT_DIR / "src" / "data" / "narration.json").read_text(encoding="utf-8"))

GUIDE_VOICE = ("id-ID-GadisNeural", "+25Hz")
PRONUNCIATION_VOICE = ("id-ID-GadisNeural", "+20Hz")
NORMAL = "+0%"
SLOW = "-20%"

# Nama huruf ditulis sesuai lafal Indonesia agar mesin suara membacanya dengan benar.
LETTERS = {
    # Vokal dibingkai kalimat pendek: satu huruf saja terdengar serak/lirih dari mesin suara.
    "a": "Huruf a. Bunyinya, a.",
    "i": "Huruf i. Bunyinya, i.",
    "u": "Huruf u. Bunyinya, u.",
    "e": "Huruf e. Bunyinya, e.",
    "o": "Huruf o. Bunyinya, o.",
    "b": "Huruf be. Bunyinya, ba. Seperti ba, pada kata baju.",
    "d": "Huruf de. Perutnya di kiri bawah. Bunyinya, da.",
    "p": "Huruf pe. Tangkainya turun ke bawah. Bunyinya, pa.",
    "q": "Huruf ki. Tangkainya turun dengan lengkungan berlawanan.",
    "ng": "Bunyi nga. Seperti pada kata, ngaji.",
    "ny": "Bunyi nya. Seperti pada kata, nyapu.",
}

SYLLABLES = ["ba", "ju", "cu", "ci", "nga", "ji", "nya", "pu", "se", "hat"]

WORDS = {
    "baju": "ba... ju... baju!",
    "cuci": "cu... ci... cuci!",
    "ngaji": "nga... ji... ngaji!",
    "nyapu": "nya... pu... nyapu!",
    "sehat": "se... hat... sehat!",
}

CLIPS: dict[str, tuple[str, str, tuple[str, str]]] = {
    "stories/cerita-rumah-sehat.mp3": (
        "Rumah Sehat Dina. "
        "Pagi ini Dina bangun lebih awal. "
        "Dina mencuci tangan dengan sabun. "
        "Ibu menyapu halaman rumah. "
        "Dina membantu ibu agar rumah tetap sehat.",
        "-10%",
        GUIDE_VOICE,
    ),
    "feedback/benar.mp3": ("Hore, benar!", NORMAL, GUIDE_VOICE),
    "feedback/coba-lagi.mp3": ("Belum tepat. Yuk, coba lagi!", NORMAL, GUIDE_VOICE),
}

# Kalimat bertanda "textOnly" hanya tampil sebagai teks (tidak ada audionya).
# Kalimat bertanda "recorded" sudah memakai rekaman suara dari klien (Desember 2026) dan
# TIDAK PERNAH ditimpa oleh script ini, juga dengan --force.
RECORDED = {key for key, entry in NARRATION.items() if entry.get("recorded")}
for key, entry in NARRATION.items():
    if entry.get("textOnly"):
        continue
    CLIPS[f"guide/{key}.mp3"] = (entry.get("speech", entry["text"]), NORMAL, GUIDE_VOICE)
for letter, text in LETTERS.items():
    CLIPS[f"letters/{letter}.mp3"] = (text, "-10%" if len(text) < 30 else NORMAL, PRONUNCIATION_VOICE)
for syllable in SYLLABLES:
    # Dibingkai "Suku kata, …" agar mesin suara tidak terdengar serak/lirih pada satu suku kata.
    CLIPS[f"syllables/{syllable}.mp3"] = (f"Suku kata, {syllable}.", "-10%", PRONUNCIATION_VOICE)
for word, text in WORDS.items():
    CLIPS[f"syllables/kata-{word}.mp3"] = (text, SLOW, PRONUNCIATION_VOICE)


CATEGORY = {
    "sapaan": "Pembuka", "setelahMulai": "Pembuka", "namaKosong": "Pembuka", "namaTerisi": "Pembuka (layar 2)",
    "peta": "Instruksi", "panduan": "Instruksi", "izinMikrofon": "Instruksi",
    "pos1Pembahasan": "Instruksi", "pos2Pembahasan": "Instruksi", "pos3Pembahasan": "Instruksi",
    "pos4Misi": "Instruksi", "evaluasi": "Instruksi",
    "pos1Soal": "Instruksi", "pos2Soal": "Instruksi", "pos3Soal": "Instruksi",
    "pos1Benar": "Umpan balik benar", "pos2Benar": "Umpan balik benar", "pos3Benar": "Umpan balik benar",
    "ceritaBenar": "Umpan balik benar", "pos1Selesai": "Umpan balik benar", "pos2Selesai": "Umpan balik benar",
    "pos3Selesai": "Umpan balik benar",
    "pos1Salah": "Umpan balik coba lagi", "pos2Salah": "Umpan balik coba lagi", "pos3Salah": "Umpan balik coba lagi",
    "ceritaSalah": "Umpan balik coba lagi", "remedial": "Umpan balik coba lagi",
    "berhasil": "Penutup", "perasaanHappy": "Penutup", "perasaanLearning": "Penutup", "perasaanConfused": "Penutup",
}


def category(rel: str) -> str:
    if rel.startswith("guide/"):
        return CATEGORY.get(rel[6:-4], "Instruksi")
    if rel.startswith("letters/"):
        return "Huruf"
    if rel.startswith("syllables/"):
        return "Suku kata & kata"
    if rel.startswith("stories/"):
        return "Cerita"
    if rel == "feedback/benar.mp3":
        return "Umpan balik benar"
    return "Umpan balik coba lagi"


def write_recording_list() -> None:
    order = ["Pembuka", "Pembuka (layar 2)", "Instruksi", "Huruf", "Suku kata & kata", "Cerita",
             "Umpan balik benar", "Umpan balik coba lagi", "Penutup"]
    lines = [
        "# Daftar Rekaman Suara Anak",
        "",
        "Dibuat otomatis oleh `scripts/generate-audio.py`. Kolom **Sumber** menunjukkan apakah file sudah",
        "memakai **rekaman klien** (dikirim 10 Desember 2026, tidak akan ditimpa script) atau masih",
        "**suara sintetis sementara** (penutur asli Indonesia, nada dinaikkan). Untuk mengganti suara sintetis:",
        "rekam kalimatnya, simpan sebagai MP3 dengan **nama file yang sama** di `public/audio/`, lalu build ulang.",
        "",
        "Bunyi pendek (benar, coba lagi, tombol) dan musik latar dibuat di browser; slot file penggantinya",
        "dijelaskan di `docs/ASSET_MANIFEST.md`.",
        "",
    ]
    for group in order:
        rows = [(rel, text) for rel, (text, _r, _v) in CLIPS.items() if category(rel) == group]
        if not rows:
            continue
        lines += [f"## {group}", "", "| File | Kalimat yang direkam | Sumber |", "|---|---|---|"]
        for rel, text in rows:
            display = text
            if rel.startswith("guide/"):
                display = NARRATION[rel[6:-4]]["text"]
            source = "Rekaman klien" if rel.startswith("guide/") and rel[6:-4] in RECORDED else "Suara sintetis"
            lines.append(f"| `public/audio/{rel}` | {display} | {source} |")
        lines.append("")
    newline = chr(10)
    (ROOT_DIR / "docs" / "RECORDING_LIST.md").write_text(newline.join(lines) + newline, encoding="utf-8")


async def main(force: bool) -> None:
    write_recording_list()
    made = 0
    for rel, (text, rate, (voice, pitch)) in CLIPS.items():
        target = AUDIO / rel
        if rel.startswith("guide/") and rel[6:-4] in RECORDED:
            continue
        if target.exists() and not force:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(target))
        made += 1
        print(f"ok  {rel}")
    print(f"selesai: {made} file dibuat, total {len(CLIPS)} klip")


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))

// Dile bağlı modüllerin kelime listeleri. Bomba dili (oda ayarı) hangi listenin kullanılacağını belirler.

export const STROOP_WORDS = {
  tr: { red: 'KIRMIZI', blue: 'MAVİ', green: 'YEŞİL', yellow: 'SARI' },
  en: { red: 'RED', blue: 'BLUE', green: 'GREEN', yellow: 'YELLOW' },
};

// PAROLA modülü: soru kelimesi -> doğru cevap
export const PASSPHRASES = {
  tr: [
    ['BALIK', 'ŞEMSİYE'],
    ['KALE', 'PAMUK'],
    ['BULUT', 'ÇEKİÇ'],
    ['ORMAN', 'MÜREKKEP'],
    ['YILDIZ', 'TUZ'],
    ['KUM', 'FENER'],
    ['DEMİR', 'KELEBEK'],
    ['SAAT', 'ZEYTİN'],
    ['KAYIK', 'DUMAN'],
    ['ELMAS', 'TAVŞAN'],
    ['BAYKUŞ', 'KİLİT'],
    ['RÜZGAR', 'MASA'],
    ['KÖPRÜ', 'LİMON'],
    ['GEMİ', 'TARAK'],
    ['KAPLAN', 'SABUN'],
    ['DAĞ', 'DÜĞME'],
    ['NEHİR', 'CEVİZ'],
    ['FIRTINA', 'YASTIK'],
    ['KULE', 'ARMUT'],
    ['TREN', 'DEMLİK'],
    ['AYNA', 'KİRPİ'],
    ['KARTAL', 'MAKAS'],
    ['ÇÖL', 'PİYANO'],
    ['BUZ', 'HALAT'],
  ],
  en: [
    ['FISH', 'UMBRELLA'],
    ['CASTLE', 'COTTON'],
    ['CLOUD', 'HAMMER'],
    ['FOREST', 'INK'],
    ['STAR', 'SALT'],
    ['SAND', 'LANTERN'],
    ['IRON', 'BUTTERFLY'],
    ['CLOCK', 'OLIVE'],
    ['BOAT', 'SMOKE'],
    ['DIAMOND', 'RABBIT'],
    ['OWL', 'LOCK'],
    ['WIND', 'TABLE'],
    ['BRIDGE', 'LEMON'],
    ['SHIP', 'COMB'],
    ['TIGER', 'SOAP'],
    ['MOUNTAIN', 'BUTTON'],
    ['RIVER', 'WALNUT'],
    ['STORM', 'PILLOW'],
    ['TOWER', 'PEAR'],
    ['TRAIN', 'TEAPOT'],
    ['MIRROR', 'HEDGEHOG'],
    ['EAGLE', 'SCISSORS'],
    ['DESERT', 'PIANO'],
    ['ICE', 'ROPE'],
  ],
};

// ŞİFRE ÇÖZÜCÜ: 26 harfli Latin alfabesiyle yazılabilen 5 harfli kelimeler
export const CIPHER_WORDS = {
  tr: [
    'KALEM', 'BULUT', 'DOLAP', 'MASAL', 'ROKET', 'LAMBA', 'ZEBRA', 'HOROZ', 'PERDE', 'BALON', 'TABLO', 'KAVUN',
    'TAVUK', 'SEPET', 'BEBEK', 'CEKET', 'HAVUZ', 'NOHUT', 'PAMUK', 'SALON', 'TURNA', 'VATAN', 'YUMAK', 'GURUR',
  ],
  en: [
    'PLANT', 'ROBOT', 'CANDY', 'GHOST', 'LEMON', 'MAPLE', 'NOVEL', 'OCEAN', 'PIANO', 'TIGER', 'VAPOR', 'WHALE',
    'BREAD', 'CHAIR', 'DANCE', 'EAGLE', 'FLUTE', 'GRAPE', 'HONEY', 'KNIFE', 'MOUSE', 'RIVER', 'STORM', 'WATCH',
  ],
};
// Aynı sıradaki kelimenin kanal numarası (düğmelerde yazan)
export const CIPHER_CHANNELS = [47, 12, 83, 29, 65, 38, 91, 54, 16, 72, 23, 88, 34, 61, 97, 45, 19, 76, 52, 31, 68, 84, 27, 93];

// SESTEŞ: ekrandaki kelime -> basılacak kelime. Kelimeler bilerek birbirine çok benziyor.
export const HOMOPHONES = {
  tr: [
    ['BİN', 'KÂR'],
    ['BIN', 'HAL'],
    ['PİN', 'BEN'],
    ['BEN', 'ŞAY'],
    ['ŞEY', 'BIN'],
    ['ŞAY', 'HALL'],
    ['HAL', 'PİN'],
    ['HÂL', 'ŞEY'],
    ['KAR', 'HÂL'],
    ['KÂR', 'KAAR'],
    ['KAAR', 'BİN'],
    ['HALL', 'KAR'],
    ['UÇ', 'KÖR'],
    ['ÜÇ', 'KUL'],
    ['ON', 'ŞOK'],
    ['ÖN', 'UÇ'],
    ['KUL', 'ACI'],
    ['KÜL', 'ON'],
    ['KOR', 'ÜÇ'],
    ['KÖR', 'SOK'],
    ['SOK', 'KÜL'],
    ['ŞOK', 'AÇI'],
    ['ACI', 'ÖN'],
    ['AÇI', 'KOR'],
  ],
  en: [
    ['WRITE', 'NIGHT'],
    ['RIGHT', 'FORE'],
    ['RITE', 'HOLE'],
    ['KNIGHT', 'WRITE'],
    ['NIGHT', 'FOR'],
    ['NITE', 'RIGHT'],
    ['FOUR', 'HOLL'],
    ['FOR', 'KNIGHT'],
    ['FORE', 'NITE'],
    ['WHOLE', 'RITE'],
    ['HOLE', 'FOUR'],
    ['HOLL', 'WHOLE'],
    ['THERE', 'TWO'],
    ['THEIR', 'BARE'],
    ["THEY'RE", 'SEA'],
    ['TO', 'PAIR'],
    ['TOO', 'THEIR'],
    ['TWO', 'PEAR'],
    ['SEE', "THEY'RE"],
    ['SEA', 'TOO'],
    ['BEAR', 'THERE'],
    ['BARE', 'SEE'],
    ['PAIR', 'BEAR'],
    ['PEAR', 'TO'],
  ],
};

// Birbirine en çok karışan kelimeler (düğmeler seçilirken kullanılır)
export const HOMOPHONE_GROUPS = {
  tr: [['BİN', 'BIN', 'PİN', 'BEN'], ['ŞEY', 'ŞAY'], ['HAL', 'HÂL', 'HALL'], ['KAR', 'KÂR', 'KAAR'], ['UÇ', 'ÜÇ'], ['ON', 'ÖN'], ['KUL', 'KÜL'], ['KOR', 'KÖR'], ['SOK', 'ŞOK'], ['ACI', 'AÇI']],
  en: [['WRITE', 'RIGHT', 'RITE'], ['KNIGHT', 'NIGHT', 'NITE'], ['FOUR', 'FOR', 'FORE'], ['WHOLE', 'HOLE', 'HOLL'], ['THERE', 'THEIR', "THEY'RE"], ['TO', 'TOO', 'TWO'], ['SEE', 'SEA'], ['BEAR', 'BARE'], ['PAIR', 'PEAR']],
};

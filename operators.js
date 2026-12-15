// Rainbow Six Siege Operator Database
// Sorted by in-game roster order.
// Format: [Display Name, Image Filename, Shotgun Eligibility]

const OPERATORS = {
    attack: [
        ["Striker", "STRIKER", true],
        ["Sledge", "SLEDGE", true],
        ["Thatcher", "THATCHER", true],
        ["Ash", "ASH", false],
        ["Thermite", "THERMITE", true],
        ["Twitch", "TWITCH", true],
        ["Montagne", "MONTAGNE", false],
        ["Glaz", "GLAZ", false],
        ["Fuze", "FUZE", false],
        ["Blitz", "BLITZ", false],
        ["IQ", "IQ", false],
        ["Buck", "BUCK", true],
        ["Blackbeard", "BLACKBEARD", false],
        ["Capitão", "CAPITAO", false],
        ["Hibana", "HIBANA", true],
        ["Jackal", "JACKAL", true],
        ["Ying", "YING", true],
        ["Zofia", "ZOFIA", false],
        ["Dokkaebi", "DOKKAEBI", true],
        ["Lion", "LION", true],
        ["Finka", "FINKA", true],
        ["Maverick", "MAVERICK", false],
        ["Nomad", "NOMAD", false],
        ["Gridlock", "GRIDLOCK", true],
        ["Nøkk", "NOKK", true],
        ["Amaru", "AMARU", true],
        ["Kali", "KALI", false],
        ["Iana", "IANA", false],
        ["Ace", "ACE", true],
        ["Zero", "ZERO", false],
        ["Flores", "FLORES", false],
        ["Osa", "OSA", false],
        ["Sens", "SENS", false],
        ["Grim", "GRIM", true],
        ["Brava", "BRAVA", true],
        ["Ram", "RAM", false],
        ["Deimos", "DEIMOS", true],
        ["Rauora", "RAUORA", false],
        ["Solid Snake", "SOLID_SNAKE", false]
    ],

    defense: [
        ["Sentry", "SENTRY", true],
        ["Smoke", "SMOKE", true],
        ["Mute", "MUTE", true],
        ["Castle", "CASTLE", true],
        ["Pulse", "PULSE", true],
        ["Doc", "DOC", true],
        ["Rook", "ROOK", true],
        ["Kapkan", "KAPKAN", true],
        ["Tachanka", "TACHANKA", false],
        ["Jäger", "JAGER", true],
        ["Bandit", "BANDIT", true],
        ["Frost", "FROST", true],
        ["Valkyrie", "VALKYRIE", true],
        ["Caveira", "CAVEIRA", true],
        ["Echo", "ECHO", true],
        ["Mira", "MIRA", true],
        ["Lesion", "LESION", true],
        ["Ela", "ELA", true],
        ["Vigil", "VIGIL", true],
        ["Maestro", "MAESTRO", true],
        ["Alibi", "ALIBI", true],
        ["Clash", "CLASH", false],
        ["Kaid", "KAID", true],
        ["Mozzie", "MOZZIE", false],
        ["Warden", "WARDEN", true],
        ["Goyo", "GOYO", true],
        ["Wamai", "WAMAI", false],
        ["Oryx", "ORYX", true],
        ["Melusi", "MELUSI", true],
        ["Aruni", "ARUNI", false],
        ["Thunderbird", "THUNDERBIRD", true],
        ["Thorn", "THORN", true],
        ["Azami", "AZAMI", true],
        ["Solis", "SOLIS", true],
        ["Fenrir", "FENRIR", true],
        ["Tubarão", "TUBARAO", false],
        ["Skopos", "SKOPOS", false],
        ["Denari", "DENARI", false],
        ["Noor", "NOOR", false]
    ]
};

// Convert database entries into operator objects.
for (const side of Object.keys(OPERATORS)) {
    OPERATORS[side] = OPERATORS[side].map(
        ([name, id, shotgun]) => ({
            name,
            id,
            shotgun,
            side,
            image: `images/${side}/${id}.webp`
        })
    );
}

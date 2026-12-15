// Rainbow Six Siege Operator Database
// Format: [Display Name, Image Filename, Shotgun Eligibility]

const OPERATORS = {
    attack: [
        ["Ace", "ACE", true],
        ["Amaru", "AMARU", true],
        ["Ash", "ASH", false],
        ["Blackbeard", "BLACKBEARD", false],
        ["Blitz", "BLITZ", false],
        ["Brava", "BRAVA", true],
        ["Buck", "BUCK", true],
        ["Capitão", "CAPITAO", false],
        ["Deimos", "DEIMOS", true],
        ["Dokkaebi", "DOKKAEBI", true],
        ["Finka", "FINKA", true],
        ["Flores", "FLORES", false],
        ["Fuze", "FUZE", false],
        ["Glaz", "GLAZ", false],
        ["Gridlock", "GRIDLOCK", true],
        ["Grim", "GRIM", true],
        ["Hibana", "HIBANA", true],
        ["Iana", "IANA", false],
        ["IQ", "IQ", false],
        ["Jackal", "JACKAL", true],
        ["Kali", "KALI", false],
        ["Lion", "LION", true],
        ["Maverick", "MAVERICK", false],
        ["Montagne", "MONTAGNE", false],
        ["Nøkk", "NOKK", true],
        ["Nomad", "NOMAD", false],
        ["Osa", "OSA", false],
        ["Ram", "RAM", false],
        ["Rauora", "RAUORA", false],
        ["Sens", "SENS", false],
        ["Sledge", "SLEDGE", true],
        ["Solid Snake", "SOLID_SNAKE", false],
        ["Striker", "STRIKER", true],
        ["Thatcher", "THATCHER", true],
        ["Thermite", "THERMITE", true],
        ["Twitch", "TWITCH", true],
        ["Ying", "YING", true],
        ["Zero", "ZERO", false],
        ["Zofia", "ZOFIA", false]
    ],

    defense: [
        ["Alibi", "ALIBI", true],
        ["Aruni", "ARUNI", false],
        ["Azami", "AZAMI", true],
        ["Bandit", "BANDIT", true],
        ["Castle", "CASTLE", true],
        ["Caveira", "CAVEIRA", true],
        ["Clash", "CLASH", false],
        ["Denari", "DENARI", false],
        ["Doc", "DOC", true],
        ["Echo", "ECHO", true],
        ["Ela", "ELA", true],
        ["Fenrir", "FENRIR", true],
        ["Frost", "FROST", true],
        ["Goyo", "GOYO", true],
        ["Jäger", "JAGER", true],
        ["Kaid", "KAID", true],
        ["Kapkan", "KAPKAN", true],
        ["Lesion", "LESION", true],
        ["Maestro", "MAESTRO", true],
        ["Melusi", "MELUSI", true],
        ["Mira", "MIRA", true],
        ["Mozzie", "MOZZIE", false],
        ["Mute", "MUTE", true],
        ["Noor", "NOOR", false],
        ["Oryx", "ORYX", true],
        ["Pulse", "PULSE", true],
        ["Rook", "ROOK", true],
        ["Sentry", "SENTRY", true],
        ["Skopos", "SKOPOS", false],
        ["Smoke", "SMOKE", true],
        ["Solis", "SOLIS", true],
        ["Tachanka", "TACHANKA", false],
        ["Thorn", "THORN", true],
        ["Thunderbird", "THUNDERBIRD", true],
        ["Tubarão", "TUBARAO", false],
        ["Valkyrie", "VALKYRIE", true],
        ["Vigil", "VIGIL", true],
        ["Wamai", "WAMAI", false],
        ["Warden", "WARDEN", true]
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

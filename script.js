"use strict";

/* ========================================
   CONFIGURATION
======================================== */

const STORAGE_KEY = "r6-randomizer-v1";
const ANIMATION_DURATION = 1000;
const ANIMATION_INTERVAL = 85;

const $ = id => document.getElementById(id);

let busy = false;
let disabledSide = "attack";


/* ========================================
   DEFAULT STATE
======================================== */

function createDefaultState() {
    return {
        side: "attack",
        count: 1,

        names: ["", "", "", "", ""],

        shotgun: {
            attack: false,
            defense: false
        },

        noRepeats: true,
        animation: true,

        bans: {
            attack: [],
            defense: []
        },

        disabled: {
            attack: [],
            defense: []
        },

        assignments: {
            attack: Array(5).fill(null),
            defense: Array(5).fill(null)
        },

        previous: {
            attack: Array(5).fill(null),
            defense: Array(5).fill(null)
        }
    };
}


/* ========================================
   LOCAL STORAGE
======================================== */

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            return {
                ...createDefaultState(),
                ...JSON.parse(saved)
            };
        }
    } catch (error) {
        console.warn("Unable to load saved state.", error);
    }

    return createDefaultState();
}

let state = loadState();

function saveState() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(state)
        );
    } catch (error) {
        console.warn("Unable to save state.", error);
    }
}


/* ========================================
   OPERATOR UTILITIES
======================================== */

function getOperator(side, id) {
    return OPERATORS[side].find(op => op.id === id);
}

function getEligible(side) {
    return OPERATORS[side].filter(op => {

        if (state.bans[side].includes(op.id)) {
            return false;
        }

        if (state.disabled[side].includes(op.id)) {
            return false;
        }

        if (state.shotgun[side] && !op.shotgun) {
            return false;
        }

        return true;
    });
}

// Fisher-Yates shuffle.
function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] =
            [result[j], result[i]];
    }

    return result;
}

function pickRandom(array) {
    return array[
        Math.floor(Math.random() * array.length)
    ];
}

function setStatus(message = "") {
    $("statusMessage").textContent = message;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function createPortrait(operator, lazy = false) {
    const img = document.createElement("img");

    img.src = operator.image;
    img.alt = operator.name;
    img.draggable = false;

    if (lazy) {
        img.loading = "lazy";
    }

    // Hide broken images while preserving the operator name.
    img.addEventListener("error", () => {
        img.hidden = true;
    });

    return img;
}


/* ========================================
   UNIQUE SQUAD ASSIGNMENTS
======================================== */

// Backtracking ensures that every player receives
// a unique eligible operator, even when the pool
// becomes restricted by bans and no-repeat rules.

function generateSquad(pool, previous, count) {

    const choices = Array.from(
        { length: count },
        (_, index) => shuffle(
            pool.filter(op =>
                !state.noRepeats ||
                op.id !== previous[index]
            )
        )
    );

    // Assign players with fewer choices first.
    const order = choices
        .map((options, index) => ({
            index,
            size: options.length
        }))
        .sort((a, b) => a.size - b.size);

    const result = Array(count).fill(null);
    const used = new Set();

    function assign(position) {

        if (position === count) {
            return true;
        }

        const player = order[position].index;

        for (const op of choices[player]) {

            if (used.has(op.id)) {
                continue;
            }

            result[player] = op.id;
            used.add(op.id);

            if (assign(position + 1)) {
                return true;
            }

            used.delete(op.id);
            result[player] = null;
        }

        return false;
    }

    return assign(0) ? result : null;
}


/* ========================================
   RANDOMIZE ALL
======================================== */

async function randomizeAll() {

    if (busy) return;

    setStatus();

    const side = state.side;
    const pool = getEligible(side);

    // The current assignments become the previous round.
    const previous = [...state.assignments[side]];

    if (pool.length < state.count) {
        setStatus("Not enough eligible operators.");
        return;
    }

    const result = generateSquad(
        pool,
        previous,
        state.count
    );

    if (!result) {
        setStatus(
            "No valid squad available. Adjust your filters or bans."
        );
        return;
    }

    busy = true;
    updateControls();

    try {

        // Optional one-second visual shuffle.
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (state.animation && !reducedMotion) {

            await new Promise(resolve => {

                const interval = setInterval(() => {

                    const preview = shuffle(pool)
                        .slice(0, state.count)
                        .map(op => op.id);

                    renderResults(preview);

                }, ANIMATION_INTERVAL);

                setTimeout(() => {
                    clearInterval(interval);
                    resolve();
                }, ANIMATION_DURATION);
            });
        }

        state.previous[side] = previous;

        state.assignments[side] = Array.from(
            { length: 5 },
            (_, index) => result[index] || null
        );

        saveState();

    } finally {
        busy = false;
        renderAll();
    }
}


/* ========================================
   INDIVIDUAL REROLL
======================================== */

function rerollPlayer(index) {

    if (busy) return;

    setStatus();

    const side = state.side;
    const assignments = state.assignments[side];

    // Exclude operators assigned to other active players.
    const occupied = assignments
        .slice(0, state.count)
        .filter((id, i) => i !== index && id);

    const pool = getEligible(side).filter(op => {

        if (occupied.includes(op.id)) {
            return false;
        }

        // A reroll must produce a different result.
        if (op.id === assignments[index]) {
            return false;
        }

        if (
            state.noRepeats &&
            op.id === state.previous[side][index]
        ) {
            return false;
        }

        return true;
    });

    if (!pool.length) {
        setStatus(
            `No alternative operator for ${
                state.names[index] || `Player ${index + 1}`
            }.`
        );

        return;
    }

    assignments[index] = pickRandom(pool).id;

    saveState();
    renderResults();
}


/* ========================================
   RESULT CARDS
======================================== */

function renderResults(preview = null) {

    const container = $("results");
    const side = state.side;

    const assignments =
        preview || state.assignments[side];

    const eligible = new Set(
        getEligible(side).map(op => op.id)
    );

    container.replaceChildren();

    container.dataset.count = state.count;

    container.style.setProperty(
        "--squad-size",
        state.count
    );

    for (let index = 0; index < state.count; index++) {

        const operator = getOperator(
            side,
            assignments[index]
        );

        const card = createElement(
            "article",
            "player-card"
        );

        // Editable player name.
        const name = createElement(
            "input",
            "player-name"
        );

        name.type = "text";
        name.maxLength = 24;
        name.placeholder = `Player ${index + 1}`;
        name.value = state.names[index];
        name.disabled = busy;

        name.setAttribute(
            "aria-label",
            `Player ${index + 1} name`
        );

        name.addEventListener("input", () => {
            state.names[index] = name.value;
            saveState();
        });

        name.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                name.blur();
            }
        });

        card.append(name);

        // Operator portrait.
        const portrait = createElement(
            "div",
            "portrait"
        );

        if (operator) {
            portrait.append(createPortrait(operator));
        } else {
            portrait.append(
                createElement("span", "placeholder", "?")
            );
        }

        card.append(portrait);

        // Operator name and reroll button.
        const footer = createElement(
            "div",
            "operator-footer"
        );

        const operatorName = createElement(
            "span",
            "operator-name",
            operator ? operator.name : "Unassigned"
        );

        const reroll = createElement(
            "button",
            "reroll-button",
            "↻"
        );

        reroll.disabled = busy;

        reroll.setAttribute(
            "aria-label",
            `Reroll Player ${index + 1}`
        );

        reroll.addEventListener("click", () => {
            rerollPlayer(index);
        });

        // Highlight assignments that became unavailable.
        if (operator && !eligible.has(operator.id)) {
            card.classList.add("invalid");
            operatorName.textContent += " — Unavailable";
        }

        footer.append(operatorName, reroll);
        card.append(footer);
        container.append(card);
    }
}


/* ========================================
   BANS AND DISABLED OPERATORS
======================================== */

function toggleOperator(side, id, type) {

    if (busy) return;

    const list = state[type][side];

    if (list.includes(id)) {
        state[type][side] = list.filter(
            value => value !== id
        );
    } else {
        list.push(id);
    }

    saveState();
    setStatus();
    renderAll();
}

function renderRoster(container, side, type) {

    container.replaceChildren();

    for (const operator of OPERATORS[side]) {

        const banned = state.bans[side].includes(
            operator.id
        );

        const disabled = state.disabled[side].includes(
            operator.id
        );

        const selected = state[type][side].includes(
            operator.id
        );

        const button = createElement(
            "button",
            "roster-operator"
        );

        if (disabled) {
            button.classList.add("disabled");
        } else if (banned && type === "bans") {
            button.classList.add("banned");
        }

        button.setAttribute(
            "aria-pressed",
            String(selected)
        );

        button.setAttribute(
            "aria-label",
            `${operator.name}: ${
                disabled ? "Disabled" :
                banned ? "Banned" : "Available"
            }`
        );

        // Disabled operators cannot be toggled as match bans.
        button.disabled =
            busy || (type === "bans" && disabled);

        const portrait = createElement(
            "div",
            "roster-portrait"
        );

        portrait.append(
            createPortrait(operator, true)
        );

        if (disabled || (banned && type === "bans")) {

            portrait.append(
                createElement(
                    "span",
                    "roster-marker",
                    disabled ? "⚠" : "⊘"
                )
            );
        }

        button.append(
            portrait,
            createElement(
                "span",
                "roster-name",
                operator.name
            )
        );

        button.addEventListener("click", () => {
            toggleOperator(
                side,
                operator.id,
                type
            );
        });

        container.append(button);
    }
}


/* ========================================
   CONTROL STATE
======================================== */

function updateControls() {

    // Apply the active side's color scheme.
    document.body.dataset.side = state.side;

    document.querySelectorAll(".mode-button")
        .forEach(button => {

            const active =
                button.dataset.side === state.side;

            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", active);
            button.disabled = busy;
        });

    document.querySelectorAll("[data-count]")
        .forEach(button => {

            const active =
                Number(button.dataset.count) === state.count;

            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", active);
            button.disabled = busy;
        });

    document.querySelectorAll(".disabled-mode")
        .forEach(button => {

            const active =
                button.dataset.disabledSide === disabledSide;

            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", active);
            button.disabled = busy;
        });

    $("shotgunOnly").checked =
        state.shotgun[state.side];

    $("noRepeats").checked = state.noRepeats;
    $("animationEnabled").checked = state.animation;

    $("shotgunOnly").disabled = busy;
    $("noRepeats").disabled = busy;
    $("animationEnabled").disabled = busy;

    $("randomizeButton").disabled = busy;
    $("resetButton").disabled = busy;
    $("settingsButton").disabled = busy;

    $("randomizeButton").textContent =
        busy ? "RANDOMIZING..." : "RANDOMIZE ALL";
}

function renderAll() {

    updateControls();
    renderResults();

    renderRoster(
        $("banRoster"),
        state.side,
        "bans"
    );

    renderRoster(
        $("disabledRoster"),
        disabledSide,
        "disabled"
    );
}


/* ========================================
   RESET MATCH
======================================== */

function resetMatch() {

    if (busy) return;

    if (!confirm("Reset the current match?")) {
        return;
    }

    // Preserve names, preferences and Ubisoft removals.
    state.bans = {
        attack: [],
        defense: []
    };

    state.assignments = {
        attack: Array(5).fill(null),
        defense: Array(5).fill(null)
    };

    state.previous = {
        attack: Array(5).fill(null),
        defense: Array(5).fill(null)
    };

    saveState();
    setStatus();
    renderAll();
}


/* ========================================
   EVENT LISTENERS
======================================== */

document.querySelectorAll(".mode-button")
    .forEach(button => {

        button.addEventListener("click", () => {

            if (busy) return;

            state.side = button.dataset.side;

            saveState();
            setStatus();
            renderAll();
        });
    });

document.querySelectorAll("#squadButtons button")
    .forEach(button => {

        button.addEventListener("click", () => {

            if (busy) return;

            state.count = Number(button.dataset.count);

            // Clear assignments belonging to removed slots.
            for (const side of ["attack", "defense"]) {

                for (let i = state.count; i < 5; i++) {
                    state.assignments[side][i] = null;
                }
            }

            saveState();
            setStatus();
            renderAll();
        });
    });

$("shotgunOnly").addEventListener("change", event => {

    state.shotgun[state.side] = event.target.checked;

    saveState();
    setStatus();
    renderResults();
});

$("noRepeats").addEventListener("change", event => {

    state.noRepeats = event.target.checked;

    saveState();
    setStatus();
});

$("animationEnabled").addEventListener("change", event => {

    state.animation = event.target.checked;

    saveState();
});

$("randomizeButton").addEventListener(
    "click",
    randomizeAll
);

$("resetButton").addEventListener(
    "click",
    resetMatch
);

$("settingsButton").addEventListener("click", () => {

    if (busy) return;

    disabledSide = state.side;

    renderAll();
    $("settingsDialog").showModal();
});

$("closeSettings").addEventListener("click", () => {
    $("settingsDialog").close();
});

document.querySelectorAll(".disabled-mode")
    .forEach(button => {

        button.addEventListener("click", () => {

            disabledSide = button.dataset.disabledSide;

            updateControls();

            renderRoster(
                $("disabledRoster"),
                disabledSide,
                "disabled"
            );
        });
    });


/* ========================================
   INITIALIZATION
======================================== */

renderAll();

/* ========================================
   PROGRESSIVE WEB APP REGISTRATION
======================================== */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registration =
                await navigator.serviceWorker.register(
                    "./sw.js",
                    {
                        updateViaCache: "none"
                    }
                );

            // Check for updates when the app opens.
            await registration.update();

            console.log(
                "Service Worker registered:",
                registration.scope
            );

            // Check again when returning to the app.
            document.addEventListener(
                "visibilitychange",
                () => {

                    if (
                        document.visibilityState === "visible" &&
                        navigator.onLine
                    ) {
                        registration.update().catch(console.warn);
                    }

                }
            );

        } catch (error) {

            console.error(
                "Service Worker registration failed:",
                error
            );

        }

    });

}4

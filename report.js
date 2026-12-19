class GradeBook {
    constructor() {
        this.records = new Map();
        this.counter = 0;
    }

    add(name, mark) {
        const key = ++this.counter;
        this.records.set(key, { name, mark });
        return key;
    }

    remove(key) {
        this.records.delete(key);
    }

    clear() {
        this.records.clear();
    }

    list() {
        return Array.from(this.records.entries());
    }

    computeAverage() {
        if (this.records.size === 0) return 0;
        let sum = 0;
        for (const item of this.records.values()) {
            sum += item.mark;
        }
        return sum / this.records.size;
    }
}

const book = new GradeBook();

const el = {
    learnerName: document.getElementById("learnerName"),
    learnerSection: document.getElementById("learnerSection"),
    learnerCode: document.getElementById("learnerCode"),
    subjectInput: document.getElementById("subjectInput"),
    markInput: document.getElementById("markInput"),
    insertBtn: document.getElementById("insertBtn"),
    wipeBtn: document.getElementById("wipeBtn"),
    computeBtn: document.getElementById("computeBtn"),
    noticeBox: document.getElementById("noticeBox"),
    cardsGrid: document.getElementById("cardsGrid"),
    reportModal: document.getElementById("reportModal"),
    finalLetter: document.getElementById("finalLetter"),
    reportMeta: document.getElementById("reportMeta"),
    finalAvg: document.getElementById("finalAvg"),
    totalSubjects: document.getElementById("totalSubjects"),
    passStatus: document.getElementById("passStatus"),
    finalRemark: document.getElementById("finalRemark")
};

function notify(text) {
    el.noticeBox.textContent = text;
    el.noticeBox.hidden = !text;
}

function resolveTier(score) {
    if (score >= 90) return { letter: "A", remark: "Congratulations! Exceptional work throughout." };
    if (score >= 80) return { letter: "B", remark: "Very Good! Solid understanding and consistency." };
    if (score >= 70) return { letter: "C", remark: "Good effort. Keep building on this progress." };
    if (score >= 60) return { letter: "D", remark: "Satisfactory pass. Extra revision is recommended." };
    return { letter: "F", remark: "Did not meet the pass mark. Focus on fundamentals." };
}

function drawCards() {
    el.cardsGrid.innerHTML = "";
    const items = book.list();

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "placeholder";
        empty.textContent = "No subjects recorded. Use the bar above to add courses.";
        el.cardsGrid.appendChild(empty);
        return;
    }

    for (const [key, data] of items) {
        const tier = resolveTier(data.mark);
        const card = document.createElement("div");
        card.className = "subject-card";

        const top = document.createElement("div");
        top.className = "card-top";

        const title = document.createElement("span");
        title.className = "card-title";
        title.textContent = data.name;

        const del = document.createElement("button");
        del.type = "button";
        del.className = "del-btn";
        del.textContent = "Remove";
        del.addEventListener("click", () => {
            book.remove(key);
            drawCards();
            el.reportModal.hidden = true;
        });

        top.append(title, del);

        const scoreLine = document.createElement("div");
        scoreLine.className = "card-score";
        scoreLine.innerHTML = `<span>${data.mark.toFixed(1)} / 100</span><strong>Grade ${tier.letter}</strong>`;

        const track = document.createElement("div");
        track.className = "meter-track";

        const fill = document.createElement("div");
        fill.className = "meter-fill";
        fill.style.width = `${Math.min(100, Math.max(0, data.mark))}%`;

        track.appendChild(fill);
        card.append(top, scoreLine, track);
        el.cardsGrid.appendChild(card);
    }
}

function handleInsert() {
    notify("");
    const name = el.subjectInput.value.trim();
    const raw = el.markInput.value.trim();
    const mark = parseFloat(raw);

    if (name.length === 0) {
        notify("Please enter a subject name.");
        return;
    }

    if (raw === "" || Number.isNaN(mark) || mark < 0 || mark > 100) {
        notify("Marks must be a number from 0 to 100.");
        return;
    }

    book.add(name, mark);
    el.subjectInput.value = "";
    el.markInput.value = "";
    el.subjectInput.focus();
    drawCards();
}

el.insertBtn.addEventListener("click", handleInsert);

el.markInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleInsert();
    }
});

el.computeBtn.addEventListener("click", () => {
    notify("");
    const count = book.records.size;

    if (count === 0) {
        notify("Add at least one subject before generating the report.");
        return;
    }

    const avg = book.computeAverage();
    const tier = resolveTier(avg);
    const fullName = el.learnerName.value.trim() || "Student";
    const section = el.learnerSection.value.trim();
    const code = el.learnerCode.value.trim();

    const metaParts = [fullName];
    if (section) metaParts.push(section);
    if (code) metaParts.push(`Roll #${code}`);

    el.finalLetter.textContent = tier.letter;
    el.reportMeta.textContent = metaParts.join(" • ");
    el.finalAvg.textContent = `${avg.toFixed(2)}%`;
    el.totalSubjects.textContent = String(count);
    el.passStatus.textContent = avg >= 60 ? "Passed" : "Needs Retake";
    el.finalRemark.textContent = tier.remark;
    el.reportModal.hidden = false;
});

el.wipeBtn.addEventListener("click", () => {
    book.clear();
    el.learnerName.value = "";
    el.learnerSection.value = "";
    el.learnerCode.value = "";
    el.subjectInput.value = "";
    el.markInput.value = "";
    notify("");
    drawCards();
    el.reportModal.hidden = true;
});

let appRegistry = [];
let currentPick = -1;

function openPane(id, trigger) {
    document.querySelectorAll('.pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if(trigger) trigger.classList.add('active');
    if (id === 'analytics') buildStats();
    if (id === 'visuals') renderCharts();
}

function readSource(input) {
    let file = input.files[0];
    let reader = new FileReader();
    reader.onload = function() {
        let rows = reader.result.split('\n').map(r => r.trim()).filter(r => r);
        let headerRow = rows[0].replace(/\[.*?\]/g, '').trim();
        let sep = headerRow.includes(';') ? ';' : ',';
        let headers = headerRow.split(sep).map(h => h.trim());
        appRegistry = [];
        for (let i = 1; i < rows.length; i++) {
            let cells = rows[i].split(sep).map(c => c.trim());
            if (cells.length < 2) continue;
            headers.forEach((title, idx) => {
                if (idx > 1 && cells[idx] && !isNaN(parseInt(cells[idx]))) {
                    appRegistry.push({
                        student: cells[0],
                        group: cells[1],
                        lesson: title,
                        points: [parseInt(cells[idx])]
                    });
                }
            });
        }
        refreshView();
        alert("Данные загружены");
    };
    reader.readAsText(file, "windows-1251");
}

function addNew() {
    let p = document.getElementById('inpGrd').value.split(',').map(Number).filter(n => !isNaN(n));
    appRegistry.push({
        student: document.getElementById('inpFio').value,
        group: document.getElementById('inpGrp').value,
        lesson: document.getElementById('inpSub').value,
        points: p
    });
    refreshView();
}

function refreshView() {
    let body = document.querySelector('#tableMain tbody');
    body.innerHTML = appRegistry.map((item, idx) => `
        <tr onclick="pickRow(${idx})">
            <td>${item.student}</td><td>${item.group}</td><td>${item.lesson}</td><td>${item.points.join(',')}</td>
        </tr>
    `).join('');
}

function pickRow(idx) {
    currentPick = idx;
    let obj = appRegistry[idx];
    document.getElementById('inpFio').value = obj.student;
    document.getElementById('inpGrp').value = obj.group;
    document.getElementById('inpSub').value = obj.lesson;
    document.getElementById('inpGrd').value = obj.points.join(',');
    document.getElementById('modBtn').disabled = false;
    document.getElementById('delBtn').disabled = false;
}

function applyMod() {
    if (currentPick === -1) return;
    appRegistry[currentPick] = {
        student: document.getElementById('inpFio').value,
        group: document.getElementById('inpGrp').value,
        lesson: document.getElementById('inpSub').value,
        points: document.getElementById('inpGrd').value.split(',').map(Number).filter(n => !isNaN(n))
    };
    refreshView();
}

function discardRec() {
    appRegistry.splice(currentPick, 1);
    currentPick = -1;
    refreshView();
    document.getElementById('modBtn').disabled = true;
    document.getElementById('delBtn').disabled = true;
}

function buildStats() {
    let lessons = [...new Set(appRegistry.map(x => x.lesson))];
    let html = `<table><tr><th>Предмет</th><th>Ср. балл</th><th>Кол-во</th></tr>`;
    lessons.forEach(l => {
        let all = appRegistry.filter(i => i.lesson === l).flatMap(i => i.points);
        if (all.length > 0) {
            let avg = (all.reduce((a, b) => a + b, 0) / all.length).toFixed(2);
            html += `<tr><td>${l}</td><td>${avg}</td><td>${all.length}</td></tr>`;
        }
    });
    document.getElementById('statsOut').innerHTML = html + '</table>';
}

function renderCharts() {
    let canvas = document.getElementById('chartArea');
    let ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let allPoints = appRegistry.flatMap(i => i.points);
    let counts = [5, 4, 3, 2].map(v => allPoints.filter(p => p === v).length);
    let maxVal = Math.max(...counts, 1);
    counts.forEach((val, i) => {
        let barH = (val / maxVal) * 200;
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(80 + i * 100, 250 - barH, 50, barH);
        ctx.fillStyle = '#1e293b';
        ctx.fillText('Оценка ' + (5-i), 80 + i * 100, 270);
        ctx.fillText(val, 100 + i * 100, 240 - barH);
    });
}
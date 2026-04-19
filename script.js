console.log("JS Loaded");

function generateRandomExample() {
    let length = Math.floor(Math.random() * 7) + 6; // 6 to 12
    let pages = [];
    for (let i = 0; i < length; i++) {
        pages.push(Math.floor(Math.random() * 10)); // 0-9
    }
    let pagesStr = pages.join(',');
    let frames = Math.floor(Math.random() * 4) + 2; // 2-5
    document.getElementById('pages').value = pagesStr;
    document.getElementById('frames').value = frames.toString();
}

function clearOutput() {
    document.getElementById('pages').value = "";
    document.getElementById('frames').value = "";
    document.getElementById('output').innerHTML = "No results yet";
}

function getInputs() {
    let pagesStr = document.getElementById('pages').value.trim();
    let framesStr = document.getElementById('frames').value.trim();
    if (!pagesStr || !framesStr) {
        alert("Please enter both page reference string and number of frames.");
        return null;
    }
    let pages = pagesStr.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));
    let frames = parseInt(framesStr);
    if (pages.length === 0 || isNaN(frames) || frames <= 0) {
        alert("Invalid inputs.");
        return null;
    }
    return { pages, frames };
}

function runFIFO() {
    let inputs = getInputs();
    if (!inputs) return;
    let { pages, frames } = inputs;
    let frameArray = [];
    let faults = 0;
    let output = "<h3>FIFO</h3><table><tr><th>Page</th>";
    for (let i = 0; i < frames; i++) {
        output += `<th>F${i+1}</th>`;
    }
    output += "<th>Status</th></tr>";
    for (let page of pages) {
        let hit = frameArray.includes(page);
        if (!hit) {
            if (frameArray.length < frames) {
                frameArray.push(page);
            } else {
                frameArray.shift();
                frameArray.push(page);
            }
            faults++;
        }
        output += `<tr><td>${page}</td>`;
        for (let i = 0; i < frames; i++) {
            output += `<td>${frameArray[i] || '-'}</td>`;
        }
        output += `<td style="color: ${hit ? 'green' : 'red'}">${hit ? 'HIT' : 'FAULT'}</td></tr>`;
    }
    output += "</table><p>Total Page Faults: " + faults + "</p>";
    document.getElementById('output').innerHTML += output;
}

function runLRU() {
    let inputs = getInputs();
    if (!inputs) return;
    let { pages, frames } = inputs;
    let frameArray = [];
    let timestamps = [];
    let time = 0;
    let faults = 0;
    let output = "<h3>LRU</h3><table><tr><th>Page</th>";
    for (let i = 0; i < frames; i++) {
        output += `<th>F${i+1}</th>`;
    }
    output += "<th>Status</th></tr>";
    for (let page of pages) {
        time++;
        let index = frameArray.indexOf(page);
        let hit = index !== -1;
        if (hit) {
            timestamps[index] = time;
        } else {
            if (frameArray.length < frames) {
                frameArray.push(page);
                timestamps.push(time);
            } else {
                let minTimeIndex = timestamps.indexOf(Math.min(...timestamps));
                frameArray[minTimeIndex] = page;
                timestamps[minTimeIndex] = time;
            }
            faults++;
        }
        output += `<tr><td>${page}</td>`;
        for (let i = 0; i < frames; i++) {
            output += `<td>${frameArray[i] || '-'}</td>`;
        }
        output += `<td style="color: ${hit ? 'green' : 'red'}">${hit ? 'HIT' : 'FAULT'}</td></tr>`;
    }
    output += "</table><p>Total Page Faults: " + faults + "</p>";
    document.getElementById('output').innerHTML += output;
}

function runOptimal() {
    let inputs = getInputs();
    if (!inputs) return;
    let { pages, frames } = inputs;
    let frameArray = [];
    let faults = 0;
    let output = "<h3>Optimal</h3><table><tr><th>Page</th>";
    for (let i = 0; i < frames; i++) {
        output += `<th>F${i+1}</th>`;
    }
    output += "<th>Status</th></tr>";
    for (let i = 0; i < pages.length; i++) {
        let page = pages[i];
        let hit = frameArray.includes(page);
        if (!hit) {
            if (frameArray.length < frames) {
                frameArray.push(page);
            } else {
                let farthest = -1;
                let replaceIndex = -1;
                for (let j = 0; j < frameArray.length; j++) {
                    let nextUse = pages.slice(i+1).indexOf(frameArray[j]);
                    if (nextUse === -1) {
                        replaceIndex = j;
                        break;
                    } else if (nextUse > farthest) {
                        farthest = nextUse;
                        replaceIndex = j;
                    }
                }
                frameArray[replaceIndex] = page;
            }
            faults++;
        }
        output += `<tr><td>${page}</td>`;
        for (let j = 0; j < frames; j++) {
            output += `<td>${frameArray[j] || '-'}</td>`;
        }
        output += `<td style="color: ${hit ? 'green' : 'red'}">${hit ? 'HIT' : 'FAULT'}</td></tr>`;
    }
    output += "</table><p>Total Page Faults: " + faults + "</p>";
    document.getElementById('output').innerHTML += output;
}

function runAll() {
    document.getElementById('output').innerHTML = "";
    runFIFO();
    runLRU();
    runOptimal();
}
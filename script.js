// Input validation function
function validateInput(pagesStr, framesStr) {
    if (!pagesStr.trim()) {
        return "Page reference string cannot be empty.";
    }
    
    if (!framesStr.trim()) {
        return "Number of frames cannot be empty.";
    }
    
    const frames = parseInt(framesStr);
    if (isNaN(frames) || frames <= 0) {
        return "Number of frames must be a positive integer.";
    }
    
    // Parse pages - split by space or comma
    const pages = pagesStr.split(/[,\s]+/).map(p => p.trim()).filter(p => p !== '');
    if (pages.length === 0) {
        return "Page reference string must contain at least one page.";
    }
    
    for (let page of pages) {
        if (isNaN(parseInt(page))) {
            return "All page references must be numbers.";
        }
    }
    
    return { pages: pages.map(p => parseInt(p)), frames };
}

// FIFO Page Replacement Algorithm
function fifo(pages, frames) {
    const frameArray = [];
    const results = [];
    let faults = 0;
    
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const frameSnapshot = [...frameArray];
        
        if (frameArray.includes(page)) {
            results.push({
                page,
                frames: frameSnapshot,
                status: 'HIT'
            });
        } else {
            if (frameArray.length < frames) {
                frameArray.push(page);
            } else {
                frameArray.shift(); // Remove first (oldest)
                frameArray.push(page);
            }
            faults++;
            results.push({
                page,
                frames: [...frameArray],
                status: 'FAULT'
            });
        }
    }
    
    return { results, totalFaults: faults };
}

// LRU Page Replacement Algorithm
function lru(pages, frames) {
    const frameArray = [];
    const results = [];
    let faults = 0;
    
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const frameSnapshot = [...frameArray];
        
        if (frameArray.includes(page)) {
            // Move to end (most recently used)
            const index = frameArray.indexOf(page);
            frameArray.splice(index, 1);
            frameArray.push(page);
            results.push({
                page,
                frames: frameSnapshot,
                status: 'HIT'
            });
        } else {
            if (frameArray.length < frames) {
                frameArray.push(page);
            } else {
                frameArray.shift(); // Remove least recently used (first in array)
                frameArray.push(page);
            }
            faults++;
            results.push({
                page,
                frames: [...frameArray],
                status: 'FAULT'
            });
        }
    }
    
    return { results, totalFaults: faults };
}

// Optimal Page Replacement Algorithm
function optimal(pages, frames) {
    const frameArray = [];
    const results = [];
    let faults = 0;
    
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const frameSnapshot = [...frameArray];
        
        if (frameArray.includes(page)) {
            results.push({
                page,
                frames: frameSnapshot,
                status: 'HIT'
            });
        } else {
            if (frameArray.length < frames) {
                frameArray.push(page);
            } else {
                // Find the page that will be used farthest in the future
                let farthestIndex = -1;
                let replaceIndex = 0;
                
                for (let j = 0; j < frameArray.length; j++) {
                    let nextUse = -1;
                    for (let k = i + 1; k < pages.length; k++) {
                        if (pages[k] === frameArray[j]) {
                            nextUse = k;
                            break;
                        }
                    }
                    if (nextUse === -1) {
                        replaceIndex = j;
                        break;
                    } else if (nextUse > farthestIndex) {
                        farthestIndex = nextUse;
                        replaceIndex = j;
                    }
                }
                
                frameArray[replaceIndex] = page;
            }
            faults++;
            results.push({
                page,
                frames: [...frameArray],
                status: 'FAULT'
            });
        }
    }
    
    return { results, totalFaults: faults };
}

// Function to create HTML table for results
function createTable(algorithmName, data) {
    let html = `<div class="algorithm-result">
        <div class="algorithm-title">${algorithmName} Algorithm</div>
        <table>
            <thead>
                <tr>
                    <th>Page</th>`;
    
    // Determine number of frame columns (use max frames or at least 3 for display)
    const maxFrames = Math.max(...data.results.map(r => r.frames.length));
    const frameCols = Math.max(maxFrames, 3);
    
    for (let i = 1; i <= frameCols; i++) {
        html += `<th>Frame ${i}</th>`;
    }
    
    html += `<th>Status</th>
                </tr>
            </thead>
            <tbody>`;
    
    data.results.forEach(result => {
        html += `<tr>
            <td>${result.page}</td>`;
        
        for (let i = 0; i < frameCols; i++) {
            const frameValue = result.frames[i] !== undefined ? result.frames[i] : '-';
            html += `<td>${frameValue}</td>`;
        }
        
        html += `<td class="${result.status.toLowerCase()}">${result.status}</td>
            </tr>`;
    });
    
    html += `</tbody>
        </table>
        <div class="total-faults">Total Page Faults: ${data.totalFaults}</div>
    </div>`;
    
    return html;
}

// Function to run algorithm and display results
function runAlgorithm(algorithm) {
    const pagesInput = document.getElementById('pages').value;
    const framesInput = document.getElementById('frames').value;
    const errorDiv = document.getElementById('error-message');
    const resultsDiv = document.getElementById('results');
    
    // Clear previous results and errors
    errorDiv.textContent = '';
    resultsDiv.innerHTML = '';
    
    const validation = validateInput(pagesInput, framesInput);
    if (typeof validation === 'string') {
        errorDiv.textContent = validation;
        return;
    }
    
    const { pages, frames } = validation;
    let result;
    
    switch (algorithm) {
        case 'fifo':
            result = fifo(pages, frames);
            break;
        case 'lru':
            result = lru(pages, frames);
            break;
        case 'optimal':
            result = optimal(pages, frames);
            break;
    }
    
    const algorithmNames = {
        'fifo': 'FIFO',
        'lru': 'LRU',
        'optimal': 'Optimal'
    };
    
    resultsDiv.innerHTML = createTable(algorithmNames[algorithm], result);
}

// Event listeners for buttons
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('fifo-btn').addEventListener('click', () => runAlgorithm('fifo'));
    document.getElementById('lru-btn').addEventListener('click', () => runAlgorithm('lru'));
    document.getElementById('optimal-btn').addEventListener('click', () => runAlgorithm('optimal'));
});
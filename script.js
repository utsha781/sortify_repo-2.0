// Sorting Visualizer with Pause/Resume, Quick Sort, and distinct compare color

const barsContainer = document.getElementById("bars");
const sizeSlider = document.getElementById("sizeSlider");
const speedSlider = document.getElementById("speedSlider");
const newArrayBtn = document.getElementById("newArrayBtn");
const algorithmSelect = document.getElementById("algorithmSelect");
const sortBtn = document.getElementById("sortBtn");

// PAUSE BUTTON LOGIC
let pauseBtn = document.getElementById("pauseBtn");
if (!pauseBtn) {
  pauseBtn = document.createElement("button");
  pauseBtn.id = "pauseBtn";
  pauseBtn.textContent = "Pause";
  document.querySelector(".controls").appendChild(pauseBtn);
}
let isPaused = false;
let resumeResolve = null;

pauseBtn.addEventListener("click", () => {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  if (!isPaused && resumeResolve) resumeResolve();
});

async function checkPaused() {
  while (isPaused) {
    await new Promise(resolve => resumeResolve = resolve);
  }
}

let array = [];
let sorting = false;
let delay = 40;

// Populate algorithm dropdown if empty
if (algorithmSelect.options.length === 0) {
  algorithmSelect.innerHTML = `
    <option value="bubble">Bubble Sort</option>
    <option value="selection">Selection Sort</option>
    <option value="insertion">Insertion Sort</option>
    <option value="merge">Merge Sort</option>
    <option value="quick">Quick Sort</option>
  `;
}

// Generate a new random array
function generateBars(size = 40) {
  barsContainer.innerHTML = "";
  array = [];
  for (let i = 0; i < size; i++) {
    const value = Math.floor(Math.random() * 350) + 20;
    array.push(value);
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${value}px`;

    // Show value for clarity
    const label = document.createElement("span");
    label.textContent = value;
    bar.appendChild(label);

    barsContainer.appendChild(bar);
  }
}

// Update bar height and label
function updateBar(i, value) {
  const bars = document.querySelectorAll(".bar");
  bars[i].style.height = `${value}px`;
  bars[i].querySelector("span").textContent = value;
}

// Utility: sleep for animation
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Highlight bars for comparison/swap
function highlightBars(indices, className) {
  const bars = document.querySelectorAll(".bar");
  indices.forEach(i => bars[i].classList.add(className));
}
function unhighlightBars(indices, className) {
  const bars = document.querySelectorAll(".bar");
  indices.forEach(i => bars[i].classList.remove(className));
}

// Bubble Sort
async function bubbleSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 0; i < array.length; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      await checkPaused();
      highlightBars([j, j+1], "comparing");
      await sleep(delay);
      if (array[j] > array[j+1]) {
        highlightBars([j, j+1], "swap");
        [array[j], array[j+1]] = [array[j+1], array[j]];
        updateBar(j, array[j]);
        updateBar(j+1, array[j+1]);
        await sleep(delay);
        unhighlightBars([j, j+1], "swap");
      }
      unhighlightBars([j, j+1], "comparing");
    }
    bars[array.length - i - 1].classList.add("sorted");
  }
}

// Selection Sort
async function selectionSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 0; i < array.length; i++) {
    let minIdx = i;
    highlightBars([i], "comparing");
    for (let j = i + 1; j < array.length; j++) {
      await checkPaused();
      highlightBars([j], "comparing");
      await sleep(delay);
      if (array[j] < array[minIdx]) {
        unhighlightBars([minIdx], "comparing");
        minIdx = j;
        highlightBars([minIdx], "comparing");
      }
      unhighlightBars([j], "comparing");
    }
    if (minIdx !== i) {
      highlightBars([i, minIdx], "swap");
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      updateBar(i, array[i]);
      updateBar(minIdx, array[minIdx]);
      await sleep(delay);
      unhighlightBars([i, minIdx], "swap");
    }
    unhighlightBars([i, minIdx], "comparing");
    bars[i].classList.add("sorted");
  }
}

// Insertion Sort
async function insertionSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 1; i < array.length; i++) {
    let key = array[i];
    let j = i - 1;
    highlightBars([i], "comparing");
    while (j >= 0 && array[j] > key) {
      await checkPaused();
      highlightBars([j], "swap");
      array[j + 1] = array[j];
      updateBar(j + 1, array[j + 1]);
      await sleep(delay);
      unhighlightBars([j], "swap");
      j--;
    }
    array[j + 1] = key;
    updateBar(j + 1, key);
    unhighlightBars([i], "comparing");
  }
  bars.forEach(bar => bar.classList.add("sorted"));
}

// Merge Sort
async function mergeSort(start = 0, end = array.length - 1) {
  if (start >= end) return;
  const mid = Math.floor((start + end) / 2);
  await mergeSort(start, mid);
  await mergeSort(mid + 1, end);
  await merge(start, mid, end);
}

async function merge(start, mid, end) {
  const bars = document.querySelectorAll(".bar");
  const left = array.slice(start, mid + 1);
  const right = array.slice(mid + 1, end + 1);
  let i = 0, j = 0, k = start;
  while (i < left.length && j < right.length) {
    await checkPaused();
    highlightBars([k], "comparing");
    await sleep(delay);
    if (left[i] <= right[j]) {
      array[k] = left[i++];
    } else {
      array[k] = right[j++];
    }
    updateBar(k, array[k]);
    unhighlightBars([k], "comparing");
    k++;
  }
  while (i < left.length) {
    await checkPaused();
    array[k] = left[i++];
    updateBar(k, array[k]);
    k++;
    await sleep(delay);
  }
  while (j < right.length) {
    await checkPaused();
    array[k] = right[j++];
    updateBar(k, array[k]);
    k++;
    await sleep(delay);
  }
  for (let idx = start; idx <= end; idx++) {
    bars[idx].classList.add("sorted");
  }
}

// Quick Sort
async function quickSort(start = 0, end = array.length - 1) {
  if (start < end) {
    let pi = await partition(start, end);
    await quickSort(start, pi - 1);
    await quickSort(pi + 1, end);
  } else if (start >= 0 && end >= 0 && start < array.length && end < array.length) {
    document.querySelectorAll(".bar")[start].classList.add("sorted");
    document.querySelectorAll(".bar")[end].classList.add("sorted");
  }
}

async function partition(start, end) {
  const bars = document.querySelectorAll(".bar");
  let pivot = array[end];
  let i = start - 1;
  highlightBars([end], "comparing");
  for (let j = start; j < end; j++) {
    await checkPaused();
    highlightBars([j], "comparing");
    await sleep(delay);
    if (array[j] < pivot) {
      i++;
      highlightBars([i, j], "swap");
      [array[i], array[j]] = [array[j], array[i]];
      updateBar(i, array[i]);
      updateBar(j, array[j]);
      await sleep(delay);
      unhighlightBars([i, j], "swap");
    }
    unhighlightBars([j], "comparing");
  }
  highlightBars([i + 1, end], "swap");
  [array[i + 1], array[end]] = [array[end], array[i + 1]];
  updateBar(i + 1, array[i + 1]);
  updateBar(end, array[end]);
  await sleep(delay);
  unhighlightBars([i + 1, end], "swap");
  unhighlightBars([end], "comparing");
  bars[i + 1].classList.add("sorted");
  return i + 1;
}

// Start sorting
async function startSort() {
  if (sorting) return;
  sorting = true;
  sortBtn.disabled = true;
  newArrayBtn.disabled = true;
  sizeSlider.disabled = true;
  algorithmSelect.disabled = true;
  speedSlider.disabled = true;
  pauseBtn.disabled = false;

  document.querySelectorAll(".bar").forEach(b => {
    b.classList.remove("sorted", "comparing", "swap");
  });

  switch (algorithmSelect.value) {
    case "bubble":
      await bubbleSort();
      break;
    case "selection":
      await selectionSort();
      break;
    case "insertion":
      await insertionSort();
      break;
    case "merge":
      await mergeSort();
      break;
    case "quick":
      await quickSort(0, array.length - 1);
      break;
  }

  sorting = false;
  sortBtn.disabled = false;
  newArrayBtn.disabled = false;
  sizeSlider.disabled = false;
  algorithmSelect.disabled = false;
  speedSlider.disabled = false;
  pauseBtn.disabled = true;
}

// Event listeners
sizeSlider.addEventListener("input", () => generateBars(sizeSlider.value));
speedSlider.addEventListener("input", () => {
  delay = 101 - parseInt(speedSlider.value, 10);
});
newArrayBtn.addEventListener("click", () => generateBars(sizeSlider.value));
sortBtn.addEventListener("click", startSort);

// Initial array
generateBars(sizeSlider.value);
pauseBtn.disabled = true;
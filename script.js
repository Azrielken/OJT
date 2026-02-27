const REQUIRED_HOURS = 500;

// DOM elements
const dateInput = document.getElementById("date");
const inHour = document.getElementById("inHour");
const inMinute = document.getElementById("inMinute");
const inPeriod = document.getElementById("inPeriod");

const outHour = document.getElementById("outHour");
const outMinute = document.getElementById("outMinute");
const outPeriod = document.getElementById("outPeriod");

const lunchBreak = document.getElementById("lunchBreak");

const consumedHours = document.getElementById("consumedHours");
const remainingHours = document.getElementById("remainingHours");
const percentage = document.getElementById("percentage");
const progressBar = document.getElementById("progressBar");

let records = JSON.parse(localStorage.getItem("ojtRecords")) || [];
records = records.filter(r => !isNaN(parseFloat(r.total)));
localStorage.setItem("ojtRecords", JSON.stringify(records));

const today = new Date().toISOString().split("T")[0];
dateInput.setAttribute("max", today);

// Populate time dropdowns
function populateTime() {
  const hours = Array.from({length:12}, (_,i)=>i+1);
  const minutes = Array.from({length:60}, (_,i)=>i.toString().padStart(2,'0'));

  ["inHour","outHour"].forEach(id=>{
    const select = document.getElementById(id);
    hours.forEach(h=> select.innerHTML += `<option value="${h}">${h}</option>`);
  });

  ["inMinute","outMinute"].forEach(id=>{
    const select = document.getElementById(id);
    minutes.forEach(m=> select.innerHTML += `<option value="${m}">${m}</option>`);
  });

  inHour.value = 8; inMinute.value = "00"; inPeriod.value = "AM";
  outHour.value = 5; outMinute.value = "00"; outPeriod.value = "PM";
}

function convertTo24(hour, minute, period) {
  hour = parseInt(hour);
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return `${hour.toString().padStart(2,'0')}:${minute}`;
}

function addRecord() {
  const date = dateInput.value;
  if (!date) return alert("Select date!");
  if (records.some(r => r.date === date)) return alert("Record already exists!");

  const timeIn24 = convertTo24(inHour.value, inMinute.value, inPeriod.value);
  const timeOut24 = convertTo24(outHour.value, outMinute.value, outPeriod.value);

  const start = new Date(`${date}T${timeIn24}`);
  const end = new Date(`${date}T${timeOut24}`);

  let diff = (end - start) / (1000 * 60 * 60);
  if (diff <= 0 || isNaN(diff)) return alert("Invalid time!");
  if (lunchBreak.checked) diff -= 1;
  diff = Math.max(diff, 0);

  const record = {
    date,
    timeIn: `${inHour.value}:${inMinute.value} ${inPeriod.value}`,
    timeOut: `${outHour.value}:${outMinute.value} ${outPeriod.value}`,
    total: diff.toFixed(2)
  };

  records.push(record);
  localStorage.setItem("ojtRecords", JSON.stringify(records));
  displayRecords();
}

function deleteRecord(index) {
  records.splice(index,1);
  localStorage.setItem("ojtRecords", JSON.stringify(records));
  displayRecords();
}

function displayRecords() {
  const table = document.getElementById("recordTable");
  table.innerHTML = "";

  let total = 0;
  records.forEach((r,i)=>{
    const daily = parseFloat(r.total) || 0;
    total += daily;

    table.innerHTML += `
      <tr>
        <td>${r.date}</td>
        <td>${r.timeIn}</td>
        <td>${r.timeOut}</td>
        <td>${daily.toFixed(2)}</td>
        <td><button onclick="deleteRecord(${i})">Delete</button></td>
      </tr>`;
  });

  total = parseFloat(total.toFixed(2));
  const remaining = Math.max(REQUIRED_HOURS - total, 0);
  const percent = Math.min((total / REQUIRED_HOURS) * 100, 100);

  consumedHours.innerText = total.toFixed(2);
  remainingHours.innerText = remaining.toFixed(2);
  percentage.innerText = percent.toFixed(1) + "%";
  progressBar.style.width = percent + "%";
}

function printRecords() {
  window.print();
}

populateTime();
displayRecords();
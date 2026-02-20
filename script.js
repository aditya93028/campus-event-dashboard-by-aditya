let events = JSON.parse(localStorage.getItem("events")) || [
    {name:"Hackathon",type:"tech",date:"2026-03-05",venue:"Auditorium"},
    {name:"Cultural Fest",type:"cultural",date:"2026-03-12",venue:"Grounds"}
];

const cardsContainer = document.getElementById("event-cards");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const sortSelect = document.getElementById("sort");
const totalCount = document.getElementById("totalCount");
const upcomingCount = document.getElementById("upcomingCount");
const themeToggle = document.getElementById("themeToggle");

const modal = document.getElementById("eventModal");
const modalDetails = document.getElementById("modalDetails");
const closeModal = document.getElementById("closeModal");

const formModal = document.getElementById("formModal");
const addEventBtn = document.getElementById("addEventBtn");
const closeForm = document.getElementById("closeForm");
const eventForm = document.getElementById("eventForm");

function saveData() {
    localStorage.setItem("events", JSON.stringify(events));
}

function updateStats() {
    totalCount.textContent = events.length;
    const today = new Date();
    const upcoming = events.filter(e => new Date(e.date) >= today);
    upcomingCount.textContent = upcoming.length;
}

function renderEvents(list) {
    cardsContainer.innerHTML = "";
    list.forEach((e, index) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `<h3>${e.name}</h3><p>${e.date}</p><p>${e.type}</p>`;
        card.onclick = () => openModal(index);
        cardsContainer.appendChild(card);
    });
}

function filterEvents() {
    let filtered = [...events];
    const search = searchInput.value.toLowerCase();
    const type = filterSelect.value;
    const sort = sortSelect.value;

    filtered = filtered.filter(e =>
        e.name.toLowerCase().includes(search) &&
        (type === "all" || e.type === type)
    );

    if (sort === "asc") {
        filtered.sort((a,b)=> new Date(a.date) - new Date(b.date));
    } else if (sort === "desc") {
        filtered.sort((a,b)=> new Date(b.date) - new Date(a.date));
    }

    renderEvents(filtered);
    updateChart(filtered);
}

function openModal(index) {
    const e = events[index];
    modalDetails.innerHTML = `
        <h2>${e.name}</h2>
        <p>Type: ${e.type}</p>
        <p>Date: ${e.date}</p>
        <p>Venue: ${e.venue}</p>
    `;
    modal.style.display = "block";
}

closeModal.onclick = () => modal.style.display = "none";
addEventBtn.onclick = () => formModal.style.display = "block";
closeForm.onclick = () => formModal.style.display = "none";

eventForm.onsubmit = (e) => {
    e.preventDefault();
    const newEvent = {
        name: document.getElementById("name").value,
        date: document.getElementById("date").value,
        venue: document.getElementById("venue").value,
        type: document.getElementById("type").value
    };
    events.push(newEvent);
    saveData();
    filterEvents();
    updateStats();
    formModal.style.display = "none";
    eventForm.reset();
};

themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
};

searchInput.addEventListener("input", filterEvents);
filterSelect.addEventListener("change", filterEvents);
sortSelect.addEventListener("change", filterEvents);

let chart;
function updateChart(list) {
    const counts = {tech:0,cultural:0,sports:0};
    list.forEach(e => counts[e.type]++);
    if(chart) chart.destroy();
    chart = new Chart(document.getElementById("eventChart"), {
        type: "bar",
        data: {
            labels: ["Tech","Cultural","Sports"],
            datasets: [{
                data: [counts.tech, counts.cultural, counts.sports]
            }]
        },
        options: {plugins:{legend:{display:false}}}
    });
}

updateStats();
filterEvents();
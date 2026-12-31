const courses = [
  {
    id: 1,
    title: "DJ Foundations",
    level: "beginner",
    lessons: 12,
    duration: "4h 20m",
    description: "Get comfortable behind the decks. Learn your gear, find the phrasing, and make your first clean transitions.",
    mentor: "Maya Sosa",
    units: ["Meet your setup", "The anatomy of a track", "Counting bars & phrases", "Your first transition"],
  },
  {
    id: 2,
    title: "Beatmatching in Practice",
    level: "intermediate",
    lessons: 18,
    duration: "6h 10m",
    description: "Train your ears and hands to keep two tracks locked together without relying on the sync button.",
    mentor: "Leo Tanaka",
    units: ["BPM & tempo range", "Pitch fader control", "Cueing by ear", "Long blends that stay locked"],
  },
  {
    id: 3,
    title: "Build a Live Set",
    level: "advanced",
    lessons: 14,
    duration: "5h 45m",
    description: "Shape a room's energy with intentional track selection, pacing, and confident live decisions.",
    mentor: "Maya Sosa",
    units: ["Read the room", "Energy mapping", "Set structure", "Recovering from a missed blend"],
  },
  {
    id: 4,
    title: "Library & Track Prep",
    level: "beginner",
    lessons: 9,
    duration: "2h 50m",
    description: "Build a track library that is organized, reliable, and ready for the booth.",
    mentor: "Nia Reed",
    units: ["Finding your sound", "Tags that make sense", "Cue points", "Backups before the gig"],
  },
  {
    id: 5,
    title: "Creative Mixing",
    level: "intermediate",
    lessons: 16,
    duration: "5h 30m",
    description: "Use EQ, loops, and effects with intention to make transitions feel like part of the music.",
    mentor: "Leo Tanaka",
    units: ["EQ fundamentals", "Phrase loops", "FX with restraint", "Layering percussion"],
  },
  {
    id: 6,
    title: "The Club-Ready Set",
    level: "advanced",
    lessons: 11,
    duration: "4h 05m",
    description: "Prepare for real-world booth setups, sound checks, handovers, and high-pressure moments.",
    mentor: "Nia Reed",
    units: ["Booth etiquette", "Sound check", "USB & equipment prep", "The handover"],
  },
];

const grid = document.querySelector("#courseGrid");
const filterButtons = [...document.querySelectorAll(".filter")];
const searchPanel = document.querySelector("#searchPanel");
const courseSearch = document.querySelector("#courseSearch");
const searchResults = document.querySelector("#searchResults");
const menuButton = document.querySelector("#menuButton");
const nav = document.querySelector(".nav");
const courseDialog = document.querySelector("#courseDialog");
const profileDialog = document.querySelector("#profileDialog");
const courseDetail = document.querySelector("#courseDetail");
const profileContent = document.querySelector("#profileContent");
const progressKey = "tempo-course-progress";
const studentKey = "tempo-student-name";

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (error) {
    console.warn("Saved course progress could not be read.", error);
    return {};
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function completedLessons(course) {
  const saved = readProgress()[course.id];
  return Array.isArray(saved) ? saved.filter((index) => Number.isInteger(index) && index >= 0 && index < course.units.length) : [];
}

function courseProgress(course) {
  return Math.round((completedLessons(course).length / course.units.length) * 100);
}

function saveProgress(courseId, completed) {
  const progress = readProgress();
  progress[courseId] = completed;
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  } catch (error) {
    console.error("Course progress could not be saved in this browser.", error);
  }
}

function courseCard(course) {
  const progress = courseProgress(course);
  return `
    <article class="course-card" data-course="${course.id}" tabindex="0" role="button" aria-label="${course.title}, ${course.level}, ${progress}% complete">
      <div class="course-cover ${course.level}">
        <span class="level-tag">${course.level}</span>
        <div class="cover-record" aria-hidden="true"></div>
      </div>
      <div class="course-info">
        <h3>${course.title}</h3>
        <div class="course-meta">
          <span>${course.units.length} preview lessons · ${course.duration}</span>
          <strong>${progress ? `${progress}%` : "Start"}</strong>
        </div>
        <div class="progress-track" aria-label="${progress}% complete">
          <i style="width:${progress}%"></i>
        </div>
      </div>
    </article>
  `;
}

function renderCourses(filter = "all") {
  const visible = filter === "all" ? courses : courses.filter((course) => course.level === filter);
  grid.innerHTML = visible.map(courseCard).join("");
}

function openCourse(courseId) {
  const course = courses.find((item) => item.id === Number(courseId));
  if (!course) return;
  const completed = completedLessons(course);
  courseDetail.innerHTML = `
    <p class="section-kicker">${course.level} course · ${course.duration}</p>
    <h2 id="courseTitle">${course.title}</h2>
    <p class="dialog-lead">${course.description}</p>
    <p class="course-mentor">Taught by <strong>${course.mentor}</strong></p>
    <div class="lesson-heading"><h3>Course preview</h3><span>${completed.length}/${course.units.length} complete</span></div>
    <ol class="lesson-list">${course.units.map((unit, index) => `
      <li>
        <span class="lesson-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="lesson-title">${unit}<small>${index < 2 ? "Lesson · 8 min" : "Practice · 12 min"}</small></span>
        <button class="lesson-toggle ${completed.includes(index) ? "done" : ""}" data-lesson="${index}" data-course="${course.id}" aria-label="${completed.includes(index) ? "Mark incomplete" : "Mark complete"}">${completed.includes(index) ? "✓" : "○"}</button>
      </li>`).join("")}</ol>
    <p class="demo-note">Progress is saved in this browser. Course lessons are previews; no video or paid content is connected yet.</p>
  `;
  courseDialog.showModal();
}

function openProfile() {
  const name = escapeHTML(localStorage.getItem(studentKey) || "Alex Morgan");
  const done = courses.reduce((sum, course) => sum + completedLessons(course).length, 0);
  profileContent.innerHTML = `
    <p class="section-kicker">Your learning space</p>
    <h2 id="profileTitle">Welcome back, ${name.split(" ")[0]}.</h2>
    <p class="dialog-lead">Your practice, all in one place.</p>
    <div class="profile-stats"><div><strong>${done}</strong><span>lessons completed</span></div><div><strong>${courses.length}</strong><span>courses to explore</span></div></div>
    <label class="profile-label" for="studentName">Display name</label>
    <form id="profileForm" class="profile-form"><input id="studentName" name="name" maxlength="40" value="${name.replaceAll('"', "&quot;")}" required /><button class="primary-button" type="submit">Save name</button></form>
    <p class="demo-note">This demo profile is stored only in your browser. Sign-in and cloud sync are not connected.</p>
  `;
  profileDialog.showModal();
  profileContent.querySelector("#profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const nextName = new FormData(event.currentTarget).get("name").trim();
    if (!nextName) return;
    localStorage.setItem(studentKey, nextName);
    profileDialog.close();
    openProfile();
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderCourses(button.dataset.filter);
  });
});

grid.addEventListener("click", (event) => {
  const card = event.target.closest(".course-card");
  if (card) {
    openCourse(card.dataset.course);
  }
});

grid.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openCourse(event.target.closest(".course-card")?.dataset.course);
  }
});

courseDetail.addEventListener("click", (event) => {
  const button = event.target.closest(".lesson-toggle");
  if (!button) return;
  const course = courses.find((item) => item.id === Number(button.dataset.course));
  if (!course) return;
  const completed = completedLessons(course);
  const lesson = Number(button.dataset.lesson);
  const next = completed.includes(lesson) ? completed.filter((index) => index !== lesson) : [...completed, lesson].sort((a, b) => a - b);
  saveProgress(course.id, next);
  openCourse(course.id);
  renderCourses(document.querySelector(".filter.active").dataset.filter);
});

document.querySelector("#searchButton").addEventListener("click", () => {
  searchPanel.classList.add("open");
  searchPanel.setAttribute("aria-hidden", "false");
  courseSearch.focus();
  updateSearch("");
});

document.querySelector("#closeSearch").addEventListener("click", () => {
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
});

function updateSearch(query) {
  const normalized = query.trim().toLowerCase();
  const matches = courses.filter((course) =>
    `${course.title} ${course.level} ${course.description} ${course.mentor}`.toLowerCase().includes(normalized)
  );
  searchResults.innerHTML = matches
    .map((course) => `<button class="search-result" data-course="${course.id}">${course.title}<small>${course.level}</small></button>`)
    .join("") || `<span>No courses found</span>`;
}

courseSearch.addEventListener("input", (event) => updateSearch(event.target.value));

searchResults.addEventListener("click", (event) => {
  const button = event.target.closest("[data-course]");
  if (!button) return;
  const courseId = button.dataset.course;
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
  openCourse(courseId);
});

menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});

const trailerDialog = document.querySelector("#trailerDialog");
document.querySelector("#watchButton").addEventListener("click", () => trailerDialog.showModal());
document.querySelector("#closeTrailer").addEventListener("click", () => trailerDialog.close());

document.querySelector("#stagePlay").addEventListener("click", (event) => {
  event.currentTarget.textContent = event.currentTarget.textContent === "▶" ? "Ⅱ" : "▶";
  document.querySelector("#stageStatus").textContent =
    event.currentTarget.textContent === "Ⅱ" ? "Preview playing" : "Preview paused";
});

document.querySelector("#profileButton").addEventListener("click", () => {
  openProfile();
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(`#${button.dataset.close}`).close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

renderCourses();

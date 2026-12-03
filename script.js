// All blood groups, used to fill both dropdowns
const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Made-up sample donors (numbers are deliberately masked)
const sampleDonors = [
  { name: "Sample Donor 1", group: "A+", location: "Kathmandu", phone: "98XXXXXX01", available: true },
  { name: "Sample Donor 2", group: "O+", location: "Lalitpur", phone: "98XXXXXX02", available: true },
  { name: "Sample Donor 3", group: "B+", location: "Bhaktapur", phone: "98XXXXXX03", available: false },
  { name: "Sample Donor 4", group: "AB-", location: "Pokhara", phone: "98XXXXXX04", available: true },
  { name: "Sample Donor 5", group: "O-", location: "Kathmandu", phone: "98XXXXXX05", available: false }
];

// Get a page element by its id
const get = (id) => document.getElementById(id);

// Load donors the user added earlier
function loadDonors() {
  try {
    const saved = JSON.parse(localStorage.getItem("donors"));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// Save added donors; returns false if the browser blocks storage
function saveDonors() {
  try {
    localStorage.setItem("donors", JSON.stringify(addedDonors));
    return true;
  } catch (error) {
    return false;
  }
}

const addedDonors = loadDonors();

// Add the blood group options to both dropdowns
bloodGroups.forEach((group) => {
  get("searchGroup").add(new Option(group, group));
  get("group").add(new Option(group, group));
});

// Create one line of text inside a card.
// textContent shows user input as plain text, never as HTML.
function addLine(card, tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  card.appendChild(element);
}

// Filter the donors and show them as cards
function showDonors() {
  const group = get("searchGroup").value;
  const place = get("searchLocation").value.trim().toLowerCase();

  const matches = [...sampleDonors, ...addedDonors].filter((donor) =>
    (group === "" || donor.group === group) &&
    donor.location.toLowerCase().includes(place)
  );

  const list = get("donorList");
  list.innerHTML = "";

  matches.forEach((donor) => {
    const card = document.createElement("article");
    card.className = "card";
    addLine(card, "p", donor.group, "blood");
    addLine(card, "h3", donor.name);
    addLine(card, "p", "Location: " + donor.location);
    addLine(card, "p", "Contact: " + donor.phone);
    addLine(card, "span",
      donor.available ? "Available" : "Not available",
      donor.available ? "status yes" : "status no");
    list.appendChild(card);
  });

  get("resultCount").textContent = "Donors found: " + matches.length;
  get("noResult").hidden = matches.length > 0;
}

// Check the form; returns true when every field is valid
function validate(donor) {
  const errors = {
    name: /^[A-Za-zऀ-ॿ][A-Za-z0-9ऀ-ॿ .'-]{2,49}$/.test(donor.name)
      ? "" : "Enter a name of 3 to 50 characters, starting with a letter.",
    group: donor.group ? "" : "Select a blood group.",
    location: donor.location.length >= 3 ? "" : "Enter a location (at least 3 characters).",
    phone: /^9\d{9}$/.test(donor.phone) ? "" : "Enter 10 digits starting with 9."
  };

  for (const field in errors) {
    get(field + "Error").textContent = errors[field];
  }

  return Object.values(errors).every((text) => text === "");
}

// Register a new donor
get("donorForm").addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const donor = {
    name: get("name").value.trim(),
    group: get("group").value,
    location: get("location").value.trim(),
    phone: get("phone").value.trim(),
    available: get("available").value === "yes"
  };

  get("message").textContent = "";
  if (!validate(donor)) return;

  addedDonors.push(donor);
  const saved = saveDonors();
  event.target.reset();

  // Clear the search so the new donor is visible
  get("searchGroup").value = "";
  get("searchLocation").value = "";
  showDonors();

  get("message").textContent = saved
    ? "Donor registered successfully."
    : "Donor added, but this browser could not save it.";
});

// Update results while the user searches
get("searchGroup").addEventListener("change", showDonors);
get("searchLocation").addEventListener("input", showDonors);

get("clearBtn").addEventListener("click", () => {
  get("searchGroup").value = "";
  get("searchLocation").value = "";
  showDonors();
});

// Show all donors when the page opens
showDonors();
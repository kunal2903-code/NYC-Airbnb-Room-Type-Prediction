const API_URL = "https://nyc-airbnb-room-type-prediction-1a6g.onrender.com";

// [centre latitude, centre longitude, neighbourhoods the model was trained on]
const BOROUGHS = {
  Manhattan: [
    40.7831,
    -73.9712,
    "Battery Park City|Chelsea|Chinatown|Civic Center|East Harlem|East Village|Financial District|Flatiron District|Gramercy|Greenwich Village|Harlem|Hell's Kitchen|Inwood|Kips Bay|Little Italy|Lower East Side|Marble Hill|Midtown|Morningside Heights|Murray Hill|NoHo|Nolita|Roosevelt Island|SoHo|Stuyvesant Town|Theater District|Tribeca|Two Bridges|Upper East Side|Upper West Side|Washington Heights|West Village",
  ],
  Brooklyn: [
    40.6782,
    -73.9442,
    "Bath Beach|Bay Ridge|Bedford-Stuyvesant|Bensonhurst|Bergen Beach|Boerum Hill|Borough Park|Brighton Beach|Brooklyn Heights|Brownsville|Bushwick|Canarsie|Carroll Gardens|Clinton Hill|Cobble Hill|Columbia St|Coney Island|Crown Heights|Cypress Hills|DUMBO|Downtown Brooklyn|Dyker Heights|East Flatbush|East New York|Flatbush|Flatlands|Fort Greene|Fort Hamilton|Gowanus|Gravesend|Greenpoint|Kensington|Manhattan Beach|Midwood|Mill Basin|Navy Yard|Park Slope|Prospect Heights|Prospect-Lefferts Gardens|Red Hook|Sea Gate|Sheepshead Bay|South Slope|Sunset Park|Vinegar Hill|Williamsburg|Windsor Terrace",
  ],
  Queens: [
    40.7282,
    -73.7949,
    "Arverne|Astoria|Bay Terrace|Bayside|Bayswater|Belle Harbor|Bellerose|Breezy Point|Briarwood|Cambria Heights|College Point|Corona|Ditmars Steinway|Douglaston|East Elmhurst|Edgemere|Elmhurst|Far Rockaway|Flushing|Forest Hills|Fresh Meadows|Glendale|Hollis|Holliswood|Howard Beach|Jackson Heights|Jamaica|Jamaica Estates|Jamaica Hills|Kew Gardens|Kew Gardens Hills|Laurelton|Little Neck|Long Island City|Maspeth|Middle Village|Neponsit|Ozone Park|Queens Village|Rego Park|Richmond Hill|Ridgewood|Rockaway Beach|Rosedale|South Ozone Park|Springfield Gardens|St. Albans|Sunnyside|Whitestone|Woodhaven|Woodside",
  ],
  Bronx: [
    40.8448,
    -73.8648,
    "Allerton|Baychester|Belmont|Bronxdale|Castle Hill|City Island|Claremont Village|Clason Point|Co-op City|Concourse|Concourse Village|East Morrisania|Eastchester|Edenwald|Fieldston|Fordham|Highbridge|Hunts Point|Kingsbridge|Longwood|Melrose|Morris Heights|Morris Park|Morrisania|Mott Haven|Mount Eden|Mount Hope|North Riverdale|Norwood|Olinville|Parkchester|Pelham Bay|Pelham Gardens|Port Morris|Riverdale|Schuylerville|Soundview|Spuyten Duyvil|Throgs Neck|Tremont|Unionport|University Heights|Van Nest|Wakefield|West Farms|Westchester Square|Williamsbridge|Woodlawn",
  ],
  "Staten Island": [
    40.5795,
    -74.1502,
    "Arden Heights|Arrochar|Bay Terrace, Staten Island|Bull's Head|Castleton Corners|Clifton|Concord|Dongan Hills|Eltingville|Emerson Hill|Graniteville|Grant City|Great Kills|Grymes Hill|Howland Hook|Huguenot|Lighthouse Hill|Mariners Harbor|Midland Beach|New Brighton|New Dorp|New Dorp Beach|New Springville|Oakwood|Port Richmond|Prince's Bay|Randall Manor|Rosebank|Rossville|Shore Acres|Silver Lake|South Beach|St. George|Stapleton|Todt Hill|Tompkinsville|Tottenville|West Brighton|Westerleigh|Willowbrook",
  ],
};
const ICONS = {
  "Entire home/apt": "🏠",
  "Private room": "🛏️",
  "Shared room": "👥",
};

const $ = (id) => document.getElementById(id);
const form = $("form"),
  result = $("result");
let borough;

function chooseBorough(name) {
  borough = name;
  const [lat, lon, list] = BOROUGHS[name];
  form.latitude.value = lat;
  form.longitude.value = lon;
  $("neighbourhood").replaceChildren(
    ...list.split("|").map((n) => new Option(n)),
  );
  for (const b of $("boroughs").children)
    b.setAttribute("aria-checked", b.textContent === name);
}

for (const name of Object.keys(BOROUGHS)) {
  const b = document.createElement("button");
  b.type = "button";
  b.role = "radio";
  b.textContent = name;
  b.onclick = () => chooseBorough(name);
  $("boroughs").append(b);
}
chooseBorough("Manhattan");
form.availability_365.oninput = (e) => ($("days").textContent = e.target.value);

// Animated skyline
for (let i = 0; i < 20; i++) {
  const t = document.createElement("div");
  t.className = "tower";
  t.style.height = 45 + Math.random() * 85 + "px";
  t.style.animationDelay = i * 40 + "ms";
  for (let w = 0; w < 24; w++) t.append(document.createElement("i"));
  $("skyline").append(t);
}
const windows = document.querySelectorAll(".tower i");
const flicker = () =>
  windows[Math.floor(Math.random() * windows.length)].classList.toggle("lit");
for (let i = 0; i < 150; i++) flicker();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  setInterval(flicker, 180);

function show(state, title, message) {
  result.className = state;
  $("verdict").textContent = title;
  $("message").textContent = message;
}

form.onsubmit = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (const key in data)
    if (key !== "neighbourhood") data[key] = Number(data[key]);
  data.neighbourhood_group = borough;

  $("submit").disabled = true;
  $("bars").replaceChildren();
  $("icon").textContent = "?";
  show("loading", "Checking the listing…", "");
  if (innerWidth <= 800) result.scrollIntoView({ behavior: "smooth" });

  try {
    const res = await fetch(`${API_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(
        Array.isArray(body.detail)
          ? body.detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join(". ")
          : "The server returned an error.",
      );
    }
    const type = body.Predicted_room_type;
    const ranked = Object.entries(body.Probability).sort((a, b) => b[1] - a[1]);
    $("icon").textContent = ICONS[type] || "🏠";
    show(
      "open",
      type,
      `The model gives this a ${(body.Probability[type] * 100).toFixed(1)}% probability.`,
    );
    for (const [name, p] of ranked) {
      const li = document.createElement("li");
      li.innerHTML =
        '<div><span></span><span></span></div><span class="track"><b class="fill"></b></span>';
      const [label, value] = li.querySelectorAll("div span");
      label.textContent = name;
      value.textContent = (p * 100).toFixed(1) + "%";
      $("bars").append(li);
      setTimeout(() => (li.querySelector("b").style.width = p * 100 + "%"), 50);
    }
  } catch (err) {
    const offline = err instanceof TypeError;
    show(
      "error",
      "No prediction",
      offline
        ? `Could not reach ${API_URL}. Start the FastAPI server and try again.`
        : err.message,
    );
  } finally {
    $("submit").disabled = false;
  }
};

fetch(API_URL + "/")
  .then((r) => {
    if (!r.ok) throw 0;
    $("status").textContent = "Model server online";
    $("status").className = "status on";
  })
  .catch(() => {
    $("status").textContent = "Model server offline";
    $("status").className = "status off";
  });

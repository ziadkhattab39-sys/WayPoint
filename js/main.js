// WAYPOINT - main.js
// Loads destinations.json, builds cards, search, filter, details and favorites.

var destinations = [];
var favorites = JSON.parse(localStorage.getItem("favorites")) || [];
var render = function () {}; // redrawn after each favorite click

fetch("data/destinations.json")
  .then(function (response) { return response.json(); })
  .then(function (data) {
    destinations = data;
    startPage();
  });

// Build the HTML of one destination card
function cardHTML(d) {
  var saved = favorites.includes(d.id);
  return '<article class="card">' +
    '<button class="heart fav-btn' + (saved ? ' saved' : '') + '" data-id="' + d.id + '" aria-label="Favorite">' + (saved ? '♥' : '♡') + '</button>' +
    '<a href="destination-details.html?id=' + d.id + '">' +
    '<img src="' + d.image + '" alt="' + d.name + '">' +
    '<div class="card-body"><h3>' + d.name + '</h3><p>' + d.country + '</p>' +
    '<span class="tag">' + d.category + '</span></div></a></article>';
}

// Fill a container with cards
function showCards(list, id, emptyText) {
  var html = list.map(cardHTML).join("");
  document.getElementById(id).innerHTML = html || "<p>" + emptyText + "</p>";
}

// Decide what to show, depending on which page we are on
function startPage() {
  var params = new URLSearchParams(location.search);

  if (document.getElementById("featured-grid")) {
    render = function () {
      var featured = destinations.filter(function (d) { return [1, 8, 11, 16, 21, 24].includes(d.id); });
      showCards(featured, "featured-grid", "");
    };
  }

  if (document.getElementById("destinations-grid")) {
    var search = document.getElementById("search");
    var select = document.getElementById("category-filter");

    // Fill the category dropdown from the data
    var seen = [];
    destinations.forEach(function (d) {
      if (!seen.includes(d.category)) {
        seen.push(d.category);
        select.innerHTML += '<option value="' + d.category + '">' + d.category + '</option>';
      }
    });
    select.value = params.get("category") || "";

    render = function () {
      var query = search.value.toLowerCase();
      var result = destinations.filter(function (d) {
        var text = (d.name + " " + d.country + " " + d.tags.join(" ")).toLowerCase();
        return text.includes(query) && (select.value == "" || d.category == select.value);
      });
      showCards(result, "destinations-grid", "No destinations match your search.");
    };
    search.addEventListener("input", render);
    select.addEventListener("change", render);
  }

  if (document.getElementById("categories-grid")) {
    render = function () {
      var html = "";
      destinations.forEach(function (d) {
        if (!html.includes(d.category)) {
          var count = destinations.filter(function (x) { return x.category == d.category; }).length;
          html += '<article class="card"><a href="destinations.html?category=' + encodeURIComponent(d.category) + '">' +
            '<img src="' + d.image + '" alt="' + d.category + '">' +
            '<div class="card-body"><h3>' + d.category + '</h3><p>' + count + ' destinations</p></div></a></article>';
        }
      });
      document.getElementById("categories-grid").innerHTML = html;
    };
  }

  if (document.getElementById("details")) {
    render = function () {
      var d = destinations.find(function (x) { return x.id == params.get("id"); });
      if (!d) {
        document.getElementById("details").innerHTML = "<p>Destination not found.</p>";
        return;
      }
      document.title = d.name + " | WAYPOINT";
      var saved = favorites.includes(d.id);
      document.getElementById("details").innerHTML =
        '<img src="' + d.image + '" alt="' + d.name + '">' +
        '<div><span class="tag">' + d.category + '</span><h1>' + d.name + '</h1>' +
        '<p><strong>Country:</strong> ' + d.country + '</p><p>' + d.description + '</p>' +
        '<h3>Highlights</h3><ul><li>' + d.highlights.join("</li><li>") + '</li></ul>' +
        '<p><strong>Best time to visit:</strong> ' + d.bestTime + '</p>' +
        '<p><strong>Suggested duration:</strong> ' + d.duration + '</p>' +
        '<button class="btn ' + (saved ? 'outline' : 'secondary') + ' fav-btn" data-id="' + d.id + '">' +
        (saved ? 'Remove from Favorites' : 'Add to Favorites') + '</button></div>';
    };
  }

  if (document.getElementById("favorites-grid")) {
    render = function () {
      var saved = destinations.filter(function (d) { return favorites.includes(d.id); });
      showCards(saved, "favorites-grid", 'You have no favorites yet. <a href="destinations.html">Browse destinations</a>.');
    };
  }

  render();
}

// One listener for every heart / favorite button on the page
document.addEventListener("click", function (event) {
  if (!event.target.classList.contains("fav-btn")) return;
  var id = Number(event.target.dataset.id);
  if (favorites.includes(id)) {
    favorites = favorites.filter(function (x) { return x != id; });
  } else {
    favorites.push(id);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  render();
});

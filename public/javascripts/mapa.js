// Mapa centrado en Mérida, Yucatán
var map = L.map('main_map').setView([20.9674, -89.5926], 13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// Un marcador por cada bicicleta que devuelve la API
fetch('/api/bicicletas')
  .then(function (res) { return res.json(); })
  .then(function (data) {
    data.bicicletas.forEach(function (bici) {
      L.marker(bici.ubicacion, { title: 'Bicicleta ' + bici.code })
        .addTo(map)
        .bindPopup('Bicicleta ' + bici.code + ' (' + bici.color + ', ' + bici.modelo + ')');
    });
  });

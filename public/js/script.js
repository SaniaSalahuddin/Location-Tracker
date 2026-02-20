const socket = io();

// Map setup
const map = L.map("map").setView([0, 0], 2);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Sania Location Tracking Map"
}).addTo(map);

// Icons
const myIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

const otherIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

// Store markers
const markers = {};
let myMarker = null;
let centered = false;

// Store all marker coordinates for map bounds
const markerBounds = L.latLngBounds();

// Helper function to update map bounds
function updateBounds(lat, lng) {
    markerBounds.extend([lat, lng]);
    map.fitBounds(markerBounds, { padding: [50, 50] });
}

// Geolocation tracking
if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude } = position.coords;

            // Create or update my marker
            if (!myMarker) {
                myMarker = L.marker([latitude, longitude], { icon: myIcon })
                    .addTo(map)
                    .bindPopup("You");

                if (!centered) {
                    map.setView([latitude, longitude], 15);
                    centered = true;
                }
            } else {
                myMarker.setLatLng([latitude, longitude]);
            }

            // Emit location
            socket.emit("sendLocation", { latitude, longitude });

            // Update bounds
            updateBounds(latitude, longitude);
        },
        (err) => console.log(err),
        { enableHighAccuracy: true }
    );
}

// Receive other users location
socket.on("receiveLocation", (data) => {
    if (data.id === socket.id) return; // ignore my own id

    const { id, latitude, longitude } = data;

    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        markers[id] = L.marker([latitude, longitude], { icon: otherIcon })
            .addTo(map)
            .bindPopup(`User: ${id.substring(0, 5)}`);
    }

    // Update bounds
    updateBounds(latitude, longitude);
});

// Remove marker when user disconnects
socket.on("user-disconnected", (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});

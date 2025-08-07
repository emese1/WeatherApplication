
document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM fully loaded and parsed");
    getLocation();
});

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
        // Redirect to the weather endpoint with latitude and longitude
        window.location.href = `/weather?latitude=${latitude}&longitude=${longitude}`;
    }, () => {
        console.log("Geolocation permission denied or error occurred.");
        window.location.href = "/weather?error=location_denied";
    });
  } else { 
    console.log("Geolocation is not supported by this browser.");
    window.location.href = "/weather?error=not_supported";
  }
}
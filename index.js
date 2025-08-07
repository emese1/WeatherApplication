import express from 'express';
import axios from 'axios';

const app = express();
const PORT = 3100;

app.use(express.static('public'));
//app.use(express.urlencoded({ extended: true }));
//app.use(express.json());

let weatherData = {};

const weatherCodeObject= {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail"
};

app.get("/", (req, res) => {
    console.log("Rendering index.ejs");
    res.render("index.ejs", weatherData );
    weatherData ={};
});

app.get("/weather", async (req, res) => {
    const { latitude, longitude, error } = req.query;
    console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
    console.log(`Error: ${error}`);

    if (error && error === "location_denied") {
        return res.render("index.ejs", { error: "Geolocation permission denied. Please allow location access." });
    } else if (error && error === "not_supported") {
        return res.render("index.ejs", { error: "Geolocation is not supported by this browser." });
    }   

    if (!latitude || !longitude) {
        return res.render("index.ejs", { error: "Latitude and longitude are required for getting weather of current location." });
    }

    let city = "";

    try {
        city = await getCityFromCoordinates(latitude, longitude);     
    } catch (error) {
        console.log(error);
    }

    console.log(`City: ${city}`);

    let weather = {};

     try {
        weather = await getWeatherForCoordinates(latitude , longitude);  
    } catch (error) {
        console.log(error);
    }

    //console.log("Weather:");
    //console.log(weather);

    if (weather === null) {
        return res.render("index.ejs", { error: "Failed to fetch weather data. Please try again later." });
    }

    let currentTimeStr = weather.current.time;
    let startDateStr = currentTimeStr.substring(0, currentTimeStr.lastIndexOf(":") + 1) + "00";
    let startIndex = weather.hourly.time.findIndex(time => time === startDateStr);


    if (startIndex === -1 ) {
        return res.render("index.ejs", { error: "Weather data not available for the specified time range." });
    }

    //We want the next 12 hours of data
    let endIndex = startIndex + 12; 

    weatherData.latitude = weather.latitude
    weatherData.longitude = weather.longitude;
    weatherData.city = city;
    weatherData.timezone = weather.timezone;

    weatherData.current = weather.current;

    let str = roundTemperature(weatherData.current.temperature_2m);
    weatherData.current.temperature_2m  =  str + weather.current_units.temperature_2m.charAt(0);

    weatherData.current.wind_speed_10m +=  " " + weather.current_units.wind_speed_10m;
    weatherData.current.precipitation += " " + weather.current_units.precipitation;

    str = roundTemperature(weatherData.current.apparent_temperature);

    weatherData.current.apparent_temperature = str +  weather.current_units.apparent_temperature.charAt(0);
    if (weatherData.current.is_day === 1) {
        weatherData.current.image = weatherData.current.weather_code + "d";
        weatherData.current.image_big = weatherData.current.weather_code + "d_big"; 
    }
    else {
        weatherData.current.image = weatherData.current.weather_code + "n";
        weatherData.current.image_big = weatherData.current.weather_code + "n_big"; 
    }

    weatherData.current.weather_code_description = weatherCodeObject[weather.current.weather_code];
    weatherData.current.sunrise = weather.daily.sunrise[0].substr(weather.daily.sunrise[0].indexOf("T") + 1, 5);
    weatherData.current.sunset = weather.daily.sunset[0].substr(weather.daily.sunset[0].indexOf("T") + 1, 5);

    let hourly = {
        time: weather.hourly.time.slice(startIndex, endIndex),
        temperature_2m: weather.hourly.temperature_2m.slice(startIndex, endIndex),
        weathercode: weather.hourly.weathercode.slice(startIndex, endIndex),
        weathercode_description: weather.hourly.weathercode.slice(startIndex, endIndex).map(code => weatherCodeObject[code]),
        is_day: weather.hourly.is_day.slice(startIndex, endIndex)
    };

    let hourly_data = [];
    for (let i = 0; i < hourly.time.length; i++) {
        let obj = {};
        obj.time = hourly.time[i];
        obj.hour = hourly.time[i].substr(hourly.time[i].indexOf("T") + 1, 5);
        obj.temperature_2m = roundTemperature(hourly.temperature_2m[i]) + weather.hourly_units.temperature_2m.charAt(0);
        obj.weathercode = hourly.weathercode[i];
        obj.weathercode_description = hourly.weathercode_description[i];
        if (hourly.is_day[i] === 1) {
            obj.image = obj.weathercode + "d";
            obj.image_big = obj.weathercode + "d_big"; 
        } else {
            obj.image = obj.weathercode + "n";
            obj.image_big = obj.weathercode + "n_big"; 
        }
        hourly_data.push(obj);      

    }

    weatherData.hourly = hourly_data;

    let dayly_data = [];
    for (let i = 0; i < weather.daily.time.length; i++) {
        let obj = {};
        obj.time = weather.daily.time[i];

        const date = new Date(obj.time);
        obj.dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        obj.monthName = date.toLocaleDateString('en-US', { month: 'short' });
        obj.timeDescription = obj.dayName + ", " + obj.monthName + " " + date.getDate();

        obj.sunrise = weather.daily.sunrise[i];
        obj.sunset = weather.daily.sunset[i];
        obj.temperature_2m_min = roundTemperature(weather.daily.temperature_2m_min[i]) + weather.daily_units.temperature_2m_min.charAt(0);
        obj.temperature_2m_max = roundTemperature(weather.daily.temperature_2m_max[i]) + weather.daily_units.temperature_2m_max.charAt(0);
        obj.weathercode = weather.daily.weathercode[i];
        obj.weathercode_description = weatherCodeObject[weather.daily.weathercode[i]];
        obj.image = obj.weathercode + "d";
        obj.image_big = obj.weathercode + "d_big";
        dayly_data.push(obj);
    }

    weatherData.daily = dayly_data;

    weatherData.ok = 1;

    //console.log("Weather data to be rendered:", weatherData);
    
    res.redirect("/");
    
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});


async function getCityFromCoordinates(lat, lon) {
  const url = 'https://nominatim.openstreetmap.org/reverse';

  const params = {
    format: 'json',
    lat: lat,
    lon: lon
  };

  try {
    const response = await axios.get(url, {
      params: params,
      headers: {
        'User-Agent': 'Node.js Reverse Geocoder - Weather App'
      }
    });

    const data = response.data;
    const address = data.address;
    const city = address.city || address.town || address.village || 'Unknown';
    return city;
  } catch (error) {
    console.error('Error fetching city :', error.message);
    return 'Unknown';
  }
}


async function getWeatherForCoordinates(lat, long) {
    const url = "https://api.open-meteo.com/v1/forecast";
    const params = {
        latitude: lat,
        longitude: long,
        hourly: "temperature_2m,weathercode,is_day",
        // start_hour: "2025-08-03T22:00",
        //end_hour: "2025-01-08T23:59",
        daily: "sunrise,sunset,weathercode,temperature_2m_min,temperature_2m_max",
        current: "is_day,temperature_2m,weather_code,wind_speed_10m,precipitation,apparent_temperature",
        timezone: "auto"
    }

    try {
    const response = await axios.get(url, {params: params});
    const data = response.data;
    return data;
    } catch (error) {
        console.error("Error fetching weather data:", error.message);
        return null;
    }
}

function roundTemperature(str) {
    return Math.round(parseFloat(str)).toString();
}
    
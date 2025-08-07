# Weather Application

This project is a simple weather application used for getting the weather data of the current location.

## Description of the project

The application is using the Express/Node.js platform, with the Axios HTTP client and ejs templates.

For getting the weather data of the current location the opem-meteo API is used.

- https://open-meteo.com/en/docs

For getting the name of the current location the nominatim API is used:

- https://nominatim.org/release-docs/latest/api/Overview/

The lattitide and longitude coordinates are sent from the browser if the user allows this action.

## Installation

Install all dependencies listed in the package.json file by running the following command:

```
 npm install
```
Run the application:

```
 node index.js
```

or
 ```
 nodemon index.js
```

Nodemon automatically restarts the Node.js application when it detects changes in the source files. In this case we don't need to stop and restart the server manually.

Install nodemon globally or locally via npm

```
# Global install (available anywhere)
npm install -g nodemon

# Or local install (just for your project)
npm install --save-dev nodemon
```

## Example for API calls in Postman

### Open Meteo API call

https://api.open-meteo.com/v1/forecast

  - GET request

  - params =  
    {

        latitude: lat,

        longitude: long,

        hourly: "temperature_2m,weathercode,is_day",

        daily: "sunrise,sunset,weathercode,temperature_2m_min,temperature_2m_max",

        current: "is_day,temperature_2m,weather_code,wind_speed_10m,precipitation,apparent_temperature",

        timezone: "auto"

    }

 ### Nominatim API call

 https://nominatim.openstreetmap.org/reverse

  - GET request

  - params =  
    {

         format: 'json',

         lat: lat,

         lon: lon

    }  

  - headers=

    {

        'User-Agent': 'Node.js Reverse Geocoder - Weather App'

    }   
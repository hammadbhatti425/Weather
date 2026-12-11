const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const dateElement = document.getElementById("date");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const feelsDetail = document.getElementById("feelsDetail");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const rain = document.getElementById("rain");

const hourlyForecast = document.getElementById("hourlyForecast");
const dailyForecast = document.getElementById("dailyForecast");

function getWeatherInfo(code, isDay = 1) {

    if (code === 0) {
        return {
            text: "Clear Sky",
            icon: isDay ? "☀️" : "🌙"
        };
    }

    if (code === 1) {
        return { text: "Mainly Clear", icon: "🌤️" };
    }

    if (code === 2) {
        return { text: "Partly Cloudy", icon: "⛅" };
    }

    if (code === 3) {
        return { text: "Overcast", icon: "☁️" };
    }

    if (code === 45 || code === 48) {
        return { text: "Foggy", icon: "🌫️" };
    }

    if (code >= 51 && code <= 57) {
        return { text: "Drizzle", icon: "🌦️" };
    }

    if (code >= 61 && code <= 67) {
        return { text: "Rainy", icon: "🌧️" };
    }

    if (code >= 71 && code <= 77) {
        return { text: "Snowy", icon: "❄️" };
    }

    if (code >= 80 && code <= 82) {
        return { text: "Rain Showers", icon: "🌦️" };
    }

    if (code === 85 || code === 86) {
        return { text: "Snow Showers", icon: "🌨️" };
    }

    if (code >= 95) {
        return { text: "Thunderstorm", icon: "⛈️" };
    }

    return { text: "Unknown", icon: "🌤️" };
}

searchBtn.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    getWeather(city);
});


cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});

async function getWeather(city) {

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const place = geoData.results[0];

        const latitude = place.latitude;
        const longitude = place.longitude;

        // Get Weather Information

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather information is unavailable.");
        }

        const weatherData = await weatherResponse.json();

        // Display Weather

        showWeather(place, weatherData);

    } catch (error) {

        cityName.textContent = "Weather App";
        weatherCondition.textContent = error.message;

        hourlyForecast.innerHTML =
            `<p class="error">${error.message}</p>`;

        dailyForecast.innerHTML =
            `<p class="error">Please search again.</p>`;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}


function showWeather(place, data) {

    const current = data.current;

    const info = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    cityName.textContent = place.name;

    if (place.country) {
        cityName.textContent += ", " + place.country;
    }

    temperature.textContent =
        Math.round(current.temperature_2m) + "°C";

    weatherCondition.textContent = info.text;

    weatherIcon.textContent = info.icon;

    feelsLike.textContent =
        "Feels like " + Math.round(current.apparent_temperature) + "°C";

    feelsDetail.textContent =
        Math.round(current.apparent_temperature) + "°C";

    humidity.textContent =
        current.relative_humidity_2m + "%";

    wind.textContent =
        current.wind_speed_10m + " km/h";

    rain.textContent =
        current.precipitation + " mm";

    const today = new Date(current.time);

    dateElement.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    showHourlyForecast(data);
    showDailyForecast(data);

}


function showHourlyForecast(data) {

    const hours = data.hourly;

    let currentIndex = hours.time.indexOf(data.current.time);

    if (currentIndex === -1) {
        currentIndex = 0;
    }

    hourlyForecast.innerHTML = "";

    for (let i = currentIndex; i < currentIndex + 5; i++) {

        const info = getWeatherInfo(hours.weather_code[i]);

        if (i >= hours.time.length) {
            break;
        }

        const hour = hours.time[i].split("T")[1];

        const hourNumber = Number(hour.split(":")[0]);

        const hourText = hourNumber === 0
            ? "12 AM"
            : hourNumber < 12
                ? hourNumber + " AM"
                : hourNumber === 12
                    ? "12 PM"
                    : (hourNumber - 12) + " PM";

        const card = document.createElement("div");

        card.className = "hour-card";

        card.innerHTML = `
            <p>${i === currentIndex ? "Now" : hourText}</p>
            <span>${info.icon}</span>
            <h3>${Math.round(hours.temperature_2m[i])}°C</h3>
            <p>Rain: ${hours.precipitation_probability[i] ?? 0}%</p>
        `;

        hourlyForecast.appendChild(card);

    }

}

function showDailyForecast(data) {

    const days = data.daily;

    dailyForecast.innerHTML = "";

    for (let i = 0; i < days.time.length; i++) {

        const info = getWeatherInfo(days.weather_code[i]);

        const date = new Date(days.time[i] + "T12:00:00");

        const dayName = i === 0
            ? "Today"
            : date.toLocaleDateString("en-US", {
                weekday: "short"
            });

        const card = document.createElement("div");

        card.className = "day-card";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <span>${info.icon}</span>
            <p>${info.text}</p>
            <h3>${Math.round(days.temperature_2m_max[i])}° / ${Math.round(days.temperature_2m_min[i])}°</h3>
        `;

        dailyForecast.appendChild(card);

    }

};

getWeather("Karachi");

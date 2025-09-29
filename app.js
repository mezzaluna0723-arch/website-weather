class WeatherApp {
  constructor(apiUrl) {
      this.apiUrl = apiUrl;
      this.keywordInput = document.querySelector(".keyword");
      this.searchButton = document.querySelector(".btn-search");
      this.currentWeather = document.getElementById("current-weather");
      this.forecastContainer = document.getElementById("forecast");
      this.historyList = document.getElementById("history-list");

      this.init();
  }

  init() {
      this.searchButton.onclick = () => this.searchWeather();
      this.keywordInput.addEventListener("keypress", (e) => {
          if (e.key === "Enter") this.searchWeather();
      });
  }

  async searchWeather() {
      const city = this.keywordInput.value.trim();
      if (!city) {
          this.showError("Ketik nama kota terlebih dahulu.");
          return;
      }

      try {
          const response = await fetch(`${this.apiUrl}&q=${city}`);
          const data = await response.json();

          if (data.error) {
              if (data.error.code === 1006) {
                  this.showError("Lokasi tidak ditemukan.");
              } else {
                  this.showError(data.error.message);
              }
          } else {
              this.renderCurrentWeather(data);
              this.renderForecast(data);
              this.renderHistoryResult(data);
              // Simpan ke database
            fetch("save_weather.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    city: data.location.name,
                    country: data.location.country,
                    temperature: data.current.temp_c,
                    condition: data.current.condition.text,
                    icon: `https:${data.current.condition.icon}`,
                    last_updated: data.current.last_updated
                })
            });

          }
      } catch (error) {
          this.showError("Terjadi kesalahan saat mengambil data.");
      }
  }

  renderCurrentWeather(data) {
      const html = `
          <h2>SAAT INI</h2>
          <h1>${data.current.temp_c} ℃</h1>
          <p>${data.current.condition.text} di ${data.location.name}</p>
          <img src="https:${data.current.condition.icon}" alt="">
          <div style="margin-top: 10px;">
              <p>Kelembapan: ${data.current.humidity}%</p>
              <p>Angin: ${data.current.wind_kph} km/jam dari ${data.current.wind_dir}</p>
              <p>Jarak Pandang: ${data.current.vis_km} km</p>
          </div>
      `;
      this.currentWeather.innerHTML = html;
  }

  renderForecast(data) {
      const forecastHours = data.forecast.forecastday[0].hour;
      let html = "";

      forecastHours.forEach(hourData => {
          const hour = new Date(hourData.time).getHours();
          html += `
              <div class="forecast-item">
                  <p>${hour.toString().padStart(2, '0')}:00 WIB</p>
                  <img src="https:${hourData.condition.icon}" alt="">
                  <h3>${hourData.temp_c} ℃</h3>
                  <p>${hourData.condition.text}</p>
              </div>
          `;
      });

      this.forecastContainer.innerHTML = html;
  }

  renderHistoryResult(data) {
      const historyItem = document.createElement("div");
      historyItem.classList.add("history-item");
      historyItem.innerHTML = `
          <h4>${data.location.name}, ${data.location.country}</h4>
          <img src="https:${data.current.condition.icon}" alt="">
          <p>${data.current.temp_c} ℃</p>
          <small>${data.current.condition.text}</small>
          <small>${data.current.last_updated}</small>
      `;
      this.historyList.prepend(historyItem);
  }

  showError(message) {
      this.currentWeather.innerHTML = `<p style="color: red;">${message}</p>`;
      this.forecastContainer.innerHTML = "";
  }
}

// Jalankan App
const app = new WeatherApp("http://api.weatherapi.com/v1/forecast.json?key=845edf830c984a2cac9151458252001&days=1&aqi=no&alerts=no");

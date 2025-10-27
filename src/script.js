class Weather {
    selectors = {
        root: "[data-js-weather]",
        form: "[data-js-weather-form]",
        input: "[data-js-weather-form-input]",
        addButton: "[data-js-weather-form-button]",
        list: "[data-js-weather-list]",
        item: "[data-js-weather-item]",
        removeButton: "[data-js-weather-remove-button]",
        empty: "[data-js-weather-empty]"
    }

    nameClasses = {
        isHidden: "is-hidden"
    }

    localStorageKey = "weather-list"

    constructor() {
        this.rootElement = document.querySelector(this.selectors.root)
        this.formElement = this.rootElement.querySelector(this.selectors.form)
        this.inputElement = this.rootElement.querySelector(this.selectors.input)
        this.addButtonElement = this.rootElement.querySelector(this.selectors.addButton)
        this.listElement = this.rootElement.querySelector(this.selectors.list)
        this.itemElement = this.rootElement.querySelector(this.selectors.item)
        this.removeButtonElement = this.rootElement.querySelector(this.selectors.removeButton)
        this.emptyElement = this.rootElement.querySelector(this.selectors.empty)
        this.condition = this.getProxy({
            listWithElements: this.getDataFromStorage()
        })

        this.render()
        this.entryPoint()
    }

    getProxy = (proxObject) => {
        return new Proxy(proxObject, {
            get: (target, value)=> {
                return target[value]
            },
            set: (target, value, newValue) => {
                target[value] = newValue

                this.render()
                this.saveElementInStorage()

                return true
            }
        })
    }

    getDataFromStorage = () => {
        let data = localStorage.getItem(this.localStorageKey)

        if(!data) {
            return []
        }

        try {
            let parseData = JSON.parse(data)
            return Array.isArray(parseData) ? parseData : []
        } catch {
            console.error('Parse error')
            return []
        }
    }

    render = () => {
        this.emptyElement.classList.toggle(this.nameClasses.isHidden, this.condition.listWithElements.length > 0)

        this.listElement.innerHTML = this.condition.listWithElements.map(({id, title, temp, feels, wind, humidity}) => `
            <li class="weather__item weather-card" id="${id}" data-js-weather-item>
                <div class="weather-card__header">
                    <h2 class="weather-card__city">${title}</h2>
                    <p class="weather-card__temp">${temp}°</p>
                </div>
                <div class="weather-card__body">
                    <span class="weather-card__info">
                        <img src="./images/temp.svg" alt="" width="24" height="24" loading="lazy" class="weather-card__body-image">
                        <p class="weather-card__text">Feels like: ${feels}°</p>
                    </span>
                    <span class="weather-card__info">
                        <img src="./images/wind-grey.svg" alt="" width="24" height="24" loading="lazy" class="weather-card__body-image">
                        <p class="weather-card__text">Wind: ${wind} km/h</p>
                    </span>
                    <span class="weather-card__info">
                        <img src="./images/humidity.svg" alt="" width="24" height="24" loading="lazy" class="weather-card__body-image">
                        <p class="weather-card__text">Humidity: ${humidity}%</p>
                    </span>
                </div>
                <button type="button" class="weather-card__remove-button button" data-js-weather-remove-button>Remove City</button>
            </li>
        `).join("")
    }

    saveElementInStorage = () => {
        localStorage.setItem(this.localStorageKey, JSON.stringify(this.condition.listWithElements))
    }

    entryPoint = () => {
        this.formElement.addEventListener("submit", (event) => this.formLoad(event))
        this.listElement.addEventListener("click", (event) => this.listOn(event))
    }

    formLoad = (infoAboutEvent) => {
        infoAboutEvent.preventDefault()

        this.getInputData()
    }

    getInputData = () => {
        let dataFromInput = this.inputElement.value

        if(dataFromInput.trim().length > 0) {
            this.addCity(dataFromInput)
            this.inputElement.value = ""
            this.inputElement.focus()
        }
    }

    addCity = async (title) => {
        try {
            let intermediateList = this.condition.listWithElements
            let key = `https://api.openweathermap.org/data/2.5/weather?q=${title}&appid=bf7e5f3b18478d9f17d9364d9771af1e&units=metric`
            let result = await fetch(key).then(result => result.json())

            if(result.cod == "404") {
                throw new Error(result.message)
            }

            intermediateList.push({
                id: crypto?.randomUUID() ?? Date.now(),
                title,
                temp: result.main.temp,
                feels: result.main.feels_like,
                wind: result.wind.speed,
                humidity: result.main.humidity
            })

            this.condition.listWithElements = intermediateList
        } catch(error) {
            alert(error)
        }
    }

    listOn = ({target}) => {
        if(target.matches(this.selectors.removeButton)) {
            let parentElement = target.closest(this.selectors.item)

            this.removeElement(parentElement.id)
        }
    }

    removeElement = (idForDelete) => {
        this.condition.listWithElements = this.condition.listWithElements.filter(({id}) => id != idForDelete)
    }
}

new Weather()
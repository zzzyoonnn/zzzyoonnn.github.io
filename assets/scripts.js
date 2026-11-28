$(function () {
  $('[data-toggle="tooltip"]').tooltip()
})

;(function () {
  'use strict'

  var supportedLanguages = ['ko', 'en', 'ja']
  var storageKey = 'preferred-language'

  function getSavedLanguage () {
    try {
      var language = window.localStorage.getItem(storageKey)
      return supportedLanguages.indexOf(language) !== -1 ? language : 'ko'
    } catch (error) {
      return 'ko'
    }
  }

  function updateButtons (language) {
    document.documentElement.setAttribute('lang', language)

    document.querySelectorAll('[data-language]').forEach(function (button) {
      var isActive = button.getAttribute('data-language') === language
      button.classList.toggle('is-active', isActive)
      button.setAttribute('aria-pressed', String(isActive))
    })
  }

  function setLanguage (language) {
    if (supportedLanguages.indexOf(language) === -1) return

    var select = document.querySelector('.goog-te-combo')
    var status = document.querySelector('.language-switcher__status')

    if (language === 'ko') {
      try {
        window.localStorage.setItem(storageKey, language)
      } catch (error) {}

      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
      updateButtons(language)

      if (select && select.value) window.location.reload()
      return
    }

    if (!select) {
      if (status) status.textContent = '번역 기능을 불러오는 중입니다.'
      return
    }

    try {
      window.localStorage.setItem(storageKey, language)
    } catch (error) {}

    select.value = language
    select.dispatchEvent(new Event('change'))
    updateButtons(language)

    if (status) status.textContent = language === 'ko' ? '한국어로 변경했습니다.' : language === 'en' ? 'Changed to English.' : '日本語に変更しました。'
  }

  window.googleTranslateElementInit = function () {
    if (!window.google || !window.google.translate) return

    new window.google.translate.TranslateElement({
      pageLanguage: 'ko',
      includedLanguages: supportedLanguages.join(','),
      autoDisplay: false
    }, 'google_translate_element')

    var savedLanguage = getSavedLanguage()
    updateButtons(savedLanguage)

    if (savedLanguage !== 'ko') {
      window.setTimeout(function () { setLanguage(savedLanguage) }, 250)
    }
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.language-switcher__button')
    if (button) setLanguage(button.getAttribute('data-language'))
  })

  updateButtons(getSavedLanguage())
})()

;(function () {
  'use strict'

  var browser = document.querySelector('[data-category-browser]')
  if (!browser) return

  var filters = browser.querySelector('[data-category-filters]')
  var cards = Array.prototype.slice.call(browser.querySelectorAll('[data-post-card]'))
  var resultCount = browser.querySelector('[data-result-count]')
  var resultLabel = browser.querySelector('[data-result-label]')
  var categories = {}
  var preferredOrder = ['architecture', 'fintech', 'n+1', 'etc', 'uncategorized']

  cards.forEach(function (card) {
    var category = card.getAttribute('data-category')
    var label = card.getAttribute('data-category-label') || category

    if (!categories[category]) {
      categories[category] = { label: label, count: 0 }
    }

    categories[category].count += 1
  })

  Object.keys(categories).sort(function (first, second) {
    var firstIndex = preferredOrder.indexOf(first)
    var secondIndex = preferredOrder.indexOf(second)

    if (firstIndex === -1 && secondIndex === -1) {
      return categories[first].label.localeCompare(categories[second].label)
    }
    if (firstIndex === -1) return 1
    if (secondIndex === -1) return -1
    return firstIndex - secondIndex
  }).forEach(function (category) {
    var button = document.createElement('button')
    var label = document.createElement('span')
    var count = document.createElement('span')

    button.className = 'post-browser__filter'
    button.type = 'button'
    button.setAttribute('data-category-filter', category)
    button.setAttribute('aria-pressed', 'false')

    label.textContent = categories[category].label
    count.className = 'post-browser__filter-count'
    count.textContent = categories[category].count

    button.appendChild(label)
    button.appendChild(count)
    filters.appendChild(button)
  })

  function filterPosts (category, updateUrl) {
    var visibleCount = 0
    var label = '전체 글'

    cards.forEach(function (card) {
      var isVisible = category === 'all' || card.getAttribute('data-category') === category
      card.hidden = !isVisible
      if (isVisible) visibleCount += 1
    })

    browser.querySelectorAll('[data-category-filter]').forEach(function (button) {
      var isActive = button.getAttribute('data-category-filter') === category
      button.classList.toggle('is-active', isActive)
      button.setAttribute('aria-pressed', String(isActive))
    })

    if (category !== 'all' && categories[category]) label = categories[category].label
    if (resultCount) resultCount.textContent = visibleCount
    if (resultLabel) resultLabel.textContent = label

    if (updateUrl && window.history && window.history.replaceState) {
      var url = category === 'all' ? window.location.pathname + window.location.search : '#category=' + encodeURIComponent(category)
      window.history.replaceState(null, '', url)
    }
  }

  filters.addEventListener('click', function (event) {
    var button = event.target.closest('[data-category-filter]')
    if (!button) return
    filterPosts(button.getAttribute('data-category-filter'), true)
  })

  var initialCategory = 'all'
  var hashMatch = window.location.hash.match(/^#category=(.+)$/)
  if (hashMatch) {
    var requestedCategory = decodeURIComponent(hashMatch[1])
    if (categories[requestedCategory]) initialCategory = requestedCategory
  }

  filterPosts(initialCategory, false)
})()

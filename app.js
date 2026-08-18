(function () {
  "use strict";

  var STORAGE_KEY = "ayda-course-certificate-form-v1";
  var PAGE_WIDTH = 793.7;
  var PAGE_HEIGHT = 1122.52;

  var dayNames = {
    monday: { tr: "Pazartesi", de: "Montag" },
    tuesday: { tr: "Salı", de: "Dienstag" },
    wednesday: { tr: "Çarşamba", de: "Mittwoch" },
    thursday: { tr: "Perşembe", de: "Donnerstag" },
    friday: { tr: "Cuma", de: "Freitag" },
    saturday: { tr: "Cumartesi", de: "Samstag" },
    sunday: { tr: "Pazar", de: "Sonntag" }
  };

  var educationTypes = {
    online: { tr: "Canlı Online", de: "Live-Online-Unterricht" },
    inPerson: { tr: "Yüz Yüze", de: "Präsenzunterricht" },
    hybrid: { tr: "Hibrit", de: "Hybridunterricht" }
  };

  var courseStatuses = {
    ongoing: { tr: "Devam ediyor", de: "Laufender Kurs" },
    completed: { tr: "Tamamlandı", de: "Kurs abgeschlossen" }
  };

  var assetDefaults = {
    logo: "assets/logo.png",
    signature: "assets/imza.png",
    stamp: "assets/kase.png"
  };

  var assetLabels = {
    logo: document.getElementById("logo-file-name"),
    signature: document.getElementById("signature-file-name"),
    stamp: document.getElementById("stamp-file-name")
  };

  var form = document.getElementById("certificate-form");
  var previewPanel = document.getElementById("document-preview");
  var previewTitle = document.getElementById("preview-title");
  var documentStage = document.getElementById("document-stage");
  var validationSummary = document.getElementById("validation-summary");
  var appStatus = document.getElementById("app-status");
  var rememberCheckbox = document.getElementById("remember-form");
  var confirmDialog = document.getElementById("confirm-dialog");
  var confirmTitle = document.getElementById("confirm-title");
  var confirmMessage = document.getElementById("confirm-message");
  var confirmAction = document.getElementById("confirm-action");
  var pendingConfirmation = null;
  var statusTimer = null;

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function todayForInput() {
    var date = new Date();
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function defaultDocumentNumber() {
    return "AYDA-" + new Date().getFullYear() + "-0001";
  }

  function courseTitle(level, language) {
    if (!level) {
      return "";
    }
    if (language === "de") {
      return "Deutsch als Fremdsprache – Niveau " + level;
    }
    return "Yabancı Dil Olarak Almanca – " + level + " Düzeyi";
  }

  function selectedValue(name) {
    var selected = form.querySelector('input[name="' + name + '"]:checked');
    return selected ? selected.value : "";
  }

  function selectedDays() {
    return Array.from(form.querySelectorAll('input[name="lessonDays"]:checked')).map(function (input) {
      return input.value;
    });
  }

  function readState() {
    return {
      salutation: selectedValue("salutation"),
      fullName: form.elements.fullName.value.trim(),
      tcNumber: form.elements.tcNumber.value.trim(),
      address: form.elements.address.value.trim(),
      level: selectedValue("level"),
      courseNameTr: form.elements.courseNameTr.value.trim(),
      courseNameDe: form.elements.courseNameDe.value.trim(),
      startDate: form.elements.startDate.value,
      endDate: form.elements.endDate.value,
      courseDuration: form.elements.courseDuration.value,
      totalHours: form.elements.totalHours.value,
      attendedHours: form.elements.attendedHours.value,
      lessonUnit: form.elements.lessonUnit.value,
      lessonDays: selectedDays(),
      lessonStartTime: form.elements.lessonStartTime.value,
      lessonEndTime: form.elements.lessonEndTime.value,
      educationType: form.elements.educationType.value,
      courseStatus: selectedValue("courseStatus"),
      documentNumber: form.elements.documentNumber.value.trim(),
      issueDate: form.elements.issueDate.value,
      authorizedName: form.elements.authorizedName.value.trim(),
      authorizedTitleTr: form.elements.authorizedTitleTr.value.trim(),
      authorizedTitleDe: form.elements.authorizedTitleDe.value.trim(),
      rememberForm: rememberCheckbox.checked
    };
  }

  function parseInputDate(value) {
    if (!value) {
      return null;
    }
    var parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(function (part) { return !Number.isFinite(part); })) {
      return null;
    }
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  }

  function formatDate(value, locale) {
    var date = parseInputDate(value);
    if (!date) {
      return "—";
    }
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function calculateWeeks(startValue, endValue) {
    var start = parseInputDate(startValue);
    var end = parseInputDate(endValue);
    if (!start || !end || end < start) {
      return null;
    }
    var days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
    return Math.max(1, Math.ceil(days / 7));
  }

  function courseDurationText(weeks, language) {
    if (!weeks) {
      return "—";
    }
    if (language === "de") {
      return weeks + (weeks === 1 ? " Woche" : " Wochen");
    }
    return weeks + " hafta";
  }

  function updateDurationField() {
    var weeks = calculateWeeks(form.elements.startDate.value, form.elements.endDate.value);
    form.elements.courseDuration.value = weeks ? courseDurationText(weeks, "tr") : "";
  }

  function formatDateRange(state, language) {
    var locale = language === "de" ? "de-DE" : "tr-TR";
    var start = formatDate(state.startDate, locale);
    var end = formatDate(state.endDate, locale);
    if (start === "—" && end === "—") {
      return "—";
    }
    return start + " – " + end;
  }

  function formatDays(days, language) {
    if (!days.length) {
      return "—";
    }
    return days.map(function (day) {
      return dayNames[day] ? dayNames[day][language] : day;
    }).join(", ");
  }

  function formatTimes(start, end, language) {
    if (!start && !end) {
      return "—";
    }
    if (start && end) {
      return start + " – " + end + (language === "de" ? " Uhr" : "");
    }
    return (start || end) + (language === "de" ? " Uhr" : "");
  }

  function formatHours(value, unit, language) {
    if (value === "") {
      return "—";
    }
    if (language === "de") {
      return value + " Unterrichtseinheiten à " + unit + " Minuten";
    }
    return value + " ders saati (" + unit + " dakika birim)";
  }

  function setPageValue(page, key, value) {
    page.querySelectorAll('[data-value="' + key + '"]').forEach(function (element) {
      element.textContent = value;
    });
  }

  function renderPage(page, state, language) {
    var isGerman = language === "de";
    var weeks = calculateWeeks(state.startDate, state.endDate);
    var fullNameFallback = isGerman ? "VOR- UND NACHNAME" : "AD SOYAD";
    var authorizedFallback = isGerman ? "Vor- und Nachname" : "Yetkili Adı Soyadı";
    var title = isGerman ? (state.courseNameDe || courseTitle(state.level, "de")) : (state.courseNameTr || courseTitle(state.level, "tr"));
    var salutation = state.salutation === "Herr" || state.salutation === "Frau" ? state.salutation : "";
    var issueLocale = isGerman ? "de-DE" : "tr-TR";
    var issueKey = isGerman ? "issueDateDe" : "issueDateTr";

    setPageValue(page, "fullName", state.fullName || fullNameFallback);
    setPageValue(page, "tcNumber", state.tcNumber || "—");
    setPageValue(page, "address", state.address || "—");
    setPageValue(page, "level", state.level || "—");
    setPageValue(page, "documentNumber", state.documentNumber || "—");
    setPageValue(page, issueKey, formatDate(state.issueDate, issueLocale));
    setPageValue(page, "authorizedName", state.authorizedName || authorizedFallback);

    if (isGerman) {
      setPageValue(page, "salutationDe", salutation);
      setPageValue(page, "courseNameDe", title || "Deutsch als Fremdsprache");
      setPageValue(page, "courseDatesDe", formatDateRange(state, "de"));
      setPageValue(page, "courseDurationDe", courseDurationText(weeks, "de"));
      setPageValue(page, "totalHoursDe", formatHours(state.totalHours, state.lessonUnit, "de"));
      setPageValue(page, "attendedHoursDe", formatHours(state.attendedHours, state.lessonUnit, "de"));
      setPageValue(page, "lessonDaysDe", formatDays(state.lessonDays, "de"));
      setPageValue(page, "lessonTimesDe", formatTimes(state.lessonStartTime, state.lessonEndTime, "de"));
      setPageValue(page, "educationTypeDe", educationTypes[state.educationType] ? educationTypes[state.educationType].de : "—");
      setPageValue(page, "courseStatusDe", courseStatuses[state.courseStatus] ? courseStatuses[state.courseStatus].de : "—");
      setPageValue(page, "authorizedTitleDe", state.authorizedTitleDe || "Kursleitung");
    } else {
      setPageValue(page, "courseNameTr", title || "Almanca Eğitim Programı");
      setPageValue(page, "courseDatesTr", formatDateRange(state, "tr"));
      setPageValue(page, "courseDurationTr", courseDurationText(weeks, "tr"));
      setPageValue(page, "totalHoursTr", formatHours(state.totalHours, state.lessonUnit, "tr"));
      setPageValue(page, "attendedHoursTr", formatHours(state.attendedHours, state.lessonUnit, "tr"));
      setPageValue(page, "lessonDaysTr", formatDays(state.lessonDays, "tr"));
      setPageValue(page, "lessonTimesTr", formatTimes(state.lessonStartTime, state.lessonEndTime, "tr"));
      setPageValue(page, "educationTypeTr", educationTypes[state.educationType] ? educationTypes[state.educationType].tr : "—");
      setPageValue(page, "courseStatusTr", courseStatuses[state.courseStatus] ? courseStatuses[state.courseStatus].tr : "—");
      setPageValue(page, "authorizedTitleTr", state.authorizedTitleTr || "Kurs Yönetimi");
    }

    page.querySelectorAll('[data-row="attendedHours"]').forEach(function (row) {
      row.classList.toggle("row-hidden", state.attendedHours === "");
    });
  }

  function render() {
    var state = readState();
    var trPage = document.querySelector('[data-page="tr"] .document-page');
    var dePage = document.querySelector('[data-page="de"] .document-page');
    renderPage(trPage, state, "tr");
    renderPage(dePage, state, "de");
  }

  function setOutputMode(mode, announce) {
    var normalized = mode === "de" || mode === "both" ? mode : "tr";
    document.body.dataset.outputMode = normalized;

    document.querySelectorAll(".page-shell").forEach(function (shell) {
      var pageLanguage = shell.dataset.page;
      shell.hidden = normalized !== "both" && pageLanguage !== normalized;
    });

    document.querySelectorAll("[data-preview-mode]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.previewMode === normalized));
    });

    if (normalized === "de") {
      previewTitle.textContent = "Almanca belge";
    } else if (normalized === "both") {
      previewTitle.textContent = "Türkçe + Almanca belge";
    } else {
      previewTitle.textContent = "Türkçe belge";
    }

    requestAnimationFrame(scalePreview);
    if (announce) {
      setStatus(previewTitle.textContent + " önizlemeye hazır.");
    }
  }

  function scalePreview() {
    var availableWidth = Math.max(280, documentStage.clientWidth - 8);
    var scale = Math.min(1, availableWidth / PAGE_WIDTH);
    document.querySelectorAll(".page-shell").forEach(function (shell) {
      shell.style.width = PAGE_WIDTH * scale + "px";
      shell.style.height = PAGE_HEIGHT * scale + "px";
      var page = shell.querySelector(".document-page");
      page.style.transform = "scale(" + scale + ")";
    });
  }

  function setFieldError(input, errorElement, message) {
    if (input) {
      input.setAttribute("aria-invalid", "true");
    }
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  function clearValidation() {
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (element) {
      element.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".field-error").forEach(function (element) {
      element.textContent = "";
    });
    validationSummary.hidden = true;
    validationSummary.replaceChildren();
  }

  function validateForm(options) {
    var state = readState();
    var errors = [];
    var fullNameInput = form.elements.fullName;
    var tcInput = form.elements.tcNumber;
    var startInput = form.elements.startDate;
    var endInput = form.elements.endDate;
    var totalInput = form.elements.totalHours;
    var attendedInput = form.elements.attendedHours;
    var levelInputs = form.querySelectorAll('input[name="level"]');
    var dateError = document.getElementById("date-error");
    var hoursError = document.getElementById("hours-error");

    clearValidation();

    if (!state.fullName) {
      errors.push({ input: fullNameInput, message: "Ad Soyad alanını doldurun." });
      setFieldError(fullNameInput, document.getElementById("full-name-error"), "Ad Soyad alanı zorunludur.");
    }

    if (state.tcNumber && !/^\d{11}$/.test(state.tcNumber)) {
      errors.push({ input: tcInput, message: "T.C. Kimlik No 11 rakam olmalıdır." });
      setFieldError(tcInput, document.getElementById("tc-number-error"), "11 rakam girin.");
    }

    if (!state.level) {
      errors.push({ input: levelInputs[0], message: "Bir kurs seviyesi seçin." });
      document.getElementById("level-error").textContent = "Kurs seviyesi seçimi zorunludur.";
      levelInputs.forEach(function (input) { input.setAttribute("aria-invalid", "true"); });
    }

    var startDate = parseInputDate(state.startDate);
    var endDate = parseInputDate(state.endDate);
    if (startDate && endDate && startDate > endDate) {
      errors.push({ input: startInput, message: "Başlangıç tarihi bitiş tarihinden sonra olamaz." });
      setFieldError(startInput, dateError, "Başlangıç tarihi bitiş tarihinden sonra olamaz.");
      endInput.setAttribute("aria-invalid", "true");
    }

    var totalHours = state.totalHours === "" ? null : Number(state.totalHours);
    var attendedHours = state.attendedHours === "" ? null : Number(state.attendedHours);
    if (totalHours !== null && (!Number.isFinite(totalHours) || totalHours < 0)) {
      errors.push({ input: totalInput, message: "Toplam ders saati negatif olamaz." });
      setFieldError(totalInput, hoursError, "Ders saati değerleri sıfırdan küçük olamaz.");
    }
    if (attendedHours !== null && (!Number.isFinite(attendedHours) || attendedHours < 0)) {
      errors.push({ input: attendedInput, message: "Katıldığı ders saati negatif olamaz." });
      setFieldError(attendedInput, hoursError, "Ders saati değerleri sıfırdan küçük olamaz.");
    }
    if (totalHours !== null && attendedHours !== null && attendedHours > totalHours) {
      errors.push({ input: attendedInput, message: "Katıldığı ders saati toplam ders saatini aşamaz." });
      setFieldError(attendedInput, hoursError, "Katıldığı ders saati toplam ders saatinden büyük olamaz.");
    }

    if (errors.length) {
      var heading = document.createElement("strong");
      var list = document.createElement("ul");
      heading.textContent = "Belge oluşturulamadı. Şu alanları kontrol edin:";
      errors.forEach(function (error) {
        var item = document.createElement("li");
        item.textContent = error.message;
        list.appendChild(item);
      });
      validationSummary.append(heading, list);
      validationSummary.hidden = false;
      if (!options || options.focus !== false) {
        validationSummary.focus();
        errors[0].input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }
    return true;
  }

  function setStatus(message) {
    window.clearTimeout(statusTimer);
    appStatus.textContent = message;
    statusTimer = window.setTimeout(function () {
      appStatus.textContent = "";
    }, 4500);
  }

  function persistStateIfAllowed() {
    try {
      if (rememberCheckbox.checked) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(readState()));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      setStatus("Tarayıcı yerel kayıt izni vermedi; form yalnızca bu oturumda tutuluyor.");
    }
  }

  function setRadio(name, value) {
    form.querySelectorAll('input[name="' + name + '"]').forEach(function (input) {
      input.checked = input.value === value;
    });
  }

  function applySavedState(state) {
    if (!state || state.rememberForm !== true) {
      return false;
    }

    var textFields = [
      "fullName", "tcNumber", "address", "courseNameTr", "courseNameDe",
      "startDate", "endDate", "totalHours", "attendedHours", "lessonUnit",
      "lessonStartTime", "lessonEndTime", "educationType", "documentNumber",
      "issueDate", "authorizedName", "authorizedTitleTr", "authorizedTitleDe"
    ];

    textFields.forEach(function (name) {
      if (Object.prototype.hasOwnProperty.call(state, name) && form.elements[name]) {
        form.elements[name].value = state[name] == null ? "" : state[name];
      }
    });

    setRadio("salutation", state.salutation);
    setRadio("level", state.level);
    setRadio("courseStatus", state.courseStatus);
    form.querySelectorAll('input[name="lessonDays"]').forEach(function (input) {
      input.checked = Array.isArray(state.lessonDays) && state.lessonDays.includes(input.value);
    });
    rememberCheckbox.checked = true;
    updateDurationField();
    return true;
  }

  function restoreSavedState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return false;
      }
      return applySavedState(JSON.parse(raw));
    } catch (error) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (ignored) {
        return false;
      }
      return false;
    }
  }

  function updateCourseNames() {
    var level = selectedValue("level");
    form.elements.courseNameTr.value = courseTitle(level, "tr");
    form.elements.courseNameDe.value = courseTitle(level, "de");
  }

  function markAssetUnavailable(image) {
    image.classList.add("asset-unavailable");
    var type = image.dataset.asset;
    if (type && assetLabels[type] && image.getAttribute("src") === assetDefaults[type]) {
      if (type === "logo") {
        assetLabels[type].textContent = "Logo bulunamadı — metin logo kullanılıyor";
      } else if (type === "signature") {
        assetLabels[type].textContent = "İmza bulunamadı — imza çizgisi kullanılıyor";
      } else {
        assetLabels[type].textContent = "Kaşe bulunamadı — boş kaşe alanı kullanılıyor";
      }
    }
  }

  function initializeAssetFallbacks() {
    document.querySelectorAll("[data-asset]").forEach(function (image) {
      image.addEventListener("error", function () {
        markAssetUnavailable(image);
      });
      image.addEventListener("load", function () {
        image.classList.remove("asset-unavailable");
      });
      if (image.complete && image.naturalWidth === 0) {
        markAssetUnavailable(image);
      }
    });
  }

  function setAsset(type, source, fileName) {
    document.querySelectorAll('[data-asset="' + type + '"]').forEach(function (image) {
      image.classList.remove("asset-unavailable");
      image.src = source;
    });
    if (assetLabels[type]) {
      assetLabels[type].textContent = fileName;
    }
  }

  function resetAssets() {
    Object.keys(assetDefaults).forEach(function (type) {
      var uploadName = type === "signature" ? "signatureUpload" : (type === "stamp" ? "stampUpload" : "logoUpload");
      if (form.elements[uploadName]) {
        form.elements[uploadName].value = "";
      }
      setAsset(type, assetDefaults[type], assetDefaults[type] + " aranır");
    });
  }

  function handleUpload(event, type) {
    var file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      event.target.value = "";
      setStatus("Lütfen PNG, JPG veya WebP biçiminde bir görsel seçin.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      setStatus("Görsel dosyası en fazla 5 MB olabilir.");
      return;
    }
    var reader = new FileReader();
    reader.addEventListener("load", function () {
      setAsset(type, String(reader.result), file.name + " · yalnızca bu oturum");
      setStatus(file.name + " belgeye eklendi.");
    });
    reader.addEventListener("error", function () {
      setStatus("Görsel okunamadı. Lütfen başka bir dosya deneyin.");
    });
    reader.readAsDataURL(file);
  }

  function setStartupDefaults() {
    form.elements.documentNumber.value = defaultDocumentNumber();
    form.elements.issueDate.value = todayForInput();
  }

  function resetDocumentSettings() {
    form.elements.documentNumber.value = defaultDocumentNumber();
    form.elements.issueDate.value = todayForInput();
    form.elements.authorizedName.value = "";
    form.elements.authorizedTitleTr.value = "Kurs Yönetimi";
    form.elements.authorizedTitleDe.value = "Kursleitung";
    resetAssets();
    setOutputMode("tr", false);
    clearValidation();
    render();
    persistStateIfAllowed();
    setStatus("Belge numarası, tarih, yetkili ve görseller başlangıç ayarlarına döndü.");
  }

  function clearEntireForm() {
    form.reset();
    form.elements.fullName.value = "";
    form.elements.tcNumber.value = "";
    form.elements.address.value = "";
    form.elements.startDate.value = "";
    form.elements.endDate.value = "";
    form.elements.totalHours.value = "";
    form.elements.attendedHours.value = "";
    form.elements.authorizedName.value = "";
    updateCourseNames();
    updateDurationField();
    setStartupDefaults();
    resetAssets();
    rememberCheckbox.checked = false;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (ignored) {
      setStatus("Form temizlendi; tarayıcı yerel kaydı ayrıca temizleyemedi.");
    }
    setOutputMode("tr", false);
    clearValidation();
    render();
    setStatus("Form verileri ve bu cihaza kaydedilen geçici kopya temizlendi.");
    form.elements.fullName.focus();
  }

  function askForConfirmation(config) {
    confirmTitle.textContent = config.title;
    confirmMessage.textContent = config.message;
    confirmAction.textContent = config.actionLabel;
    pendingConfirmation = config.onConfirm;
    confirmDialog.showModal();
  }

  function handleFormInput(event) {
    if (event.target === form.elements.tcNumber) {
      var digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 11);
      if (event.target.value !== digitsOnly) {
        event.target.value = digitsOnly;
      }
    }

    if (event.target.name === "startDate" || event.target.name === "endDate") {
      updateDurationField();
    }

    if (event.target.name === "level") {
      updateCourseNames();
    }

    if (event.target === rememberCheckbox && !rememberCheckbox.checked) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (ignored) {
        setStatus("Yerel kayıt kapatıldı; tarayıcı mevcut kaydı silemedi.");
      }
      setStatus("Geçici hatırlama kapatıldı ve kayıt silindi.");
    }

    clearValidation();
    render();
    persistStateIfAllowed();
  }

  function initializeEvents() {
    form.addEventListener("input", handleFormInput);
    form.addEventListener("change", handleFormInput);

    document.querySelectorAll("[data-mode]").forEach(function (button) {
      button.addEventListener("click", function () {
        setOutputMode(button.dataset.mode, true);
        render();
        if (validateForm({ focus: true })) {
          previewPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    document.querySelectorAll("[data-preview-mode]").forEach(function (button) {
      button.addEventListener("click", function () {
        setOutputMode(button.dataset.previewMode, false);
      });
    });

    document.getElementById("preview-button").addEventListener("click", function () {
      render();
      previewPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      setStatus("Önizleme güncellendi.");
    });

    document.getElementById("print-button").addEventListener("click", function () {
      render();
      if (!validateForm({ focus: true })) {
        return;
      }
      setStatus("Yazdırma penceresi açılıyor. PDF için hedef olarak “PDF'ye kaydet” seçebilirsiniz.");
      window.setTimeout(function () {
        window.print();
      }, 120);
    });

    document.getElementById("reset-document-button").addEventListener("click", resetDocumentSettings);
    document.getElementById("clear-form-button").addEventListener("click", function () {
      askForConfirmation({
        title: "Form temizlensin mi?",
        message: "Girilen kursiyer ve kurs bilgileri ile bu cihaza kaydedilen geçici kopya kaldırılacaktır.",
        actionLabel: "Formu temizle",
        onConfirm: clearEntireForm
      });
    });

    confirmDialog.addEventListener("close", function () {
      if (confirmDialog.returnValue === "confirm" && typeof pendingConfirmation === "function") {
        pendingConfirmation();
      }
      pendingConfirmation = null;
    });

    document.getElementById("logo-upload").addEventListener("change", function (event) {
      handleUpload(event, "logo");
    });
    document.getElementById("signature-upload").addEventListener("change", function (event) {
      handleUpload(event, "signature");
    });
    document.getElementById("stamp-upload").addEventListener("change", function (event) {
      handleUpload(event, "stamp");
    });

    window.addEventListener("resize", scalePreview);
    window.addEventListener("beforeprint", render);
    window.addEventListener("afterprint", function () {
      scalePreview();
      setStatus("Yazdırma işlemi tamamlandı veya kapatıldı.");
    });
  }

  function initialize() {
    setStartupDefaults();
    initializeAssetFallbacks();
    initializeEvents();
    var restored = restoreSavedState();
    updateDurationField();
    render();
    setOutputMode("tr", false);
    requestAnimationFrame(scalePreview);
    if (restored) {
      setStatus("Bu cihazda geçici olarak hatırlanan form geri yüklendi.");
    }
  }

  initialize();
})();

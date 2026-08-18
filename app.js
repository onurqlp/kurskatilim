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
    registered: { tr: "Başlayacak kursa kayıtlı", de: "Für einen bevorstehenden Kurs angemeldet" },
    ongoing: { tr: "Devam ediyor", de: "Laufender Kurs" },
    completed: { tr: "Tamamlandı", de: "Kurs abgeschlossen" }
  };

  var form = document.getElementById("certificate-form");
  var previewPanel = document.getElementById("document-preview");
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

  function courseTitle(levels, privateLesson, language) {
    var levelText = levels.join(" + ");
    if (language === "de") {
      if (privateLesson) {
        return levelText ? "Deutsch-Einzelunterricht – Niveau " + levelText : "Deutsch-Einzelunterricht";
      }
      return levelText ? "Deutsch als Fremdsprache – Niveau " + levelText : "";
    }
    if (privateLesson) {
      return levelText ? "Bire Bir Özel Almanca Dersi – " + levelText + (levels.length > 1 ? " Düzeyleri" : " Düzeyi") : "Bire Bir Özel Almanca Dersi";
    }
    return levelText ? "Yabancı Dil Olarak Almanca – " + levelText + (levels.length > 1 ? " Düzeyleri" : " Düzeyi") : "";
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

  function selectedLevels() {
    return Array.from(form.querySelectorAll('input[name="levels"]:checked')).map(function (input) {
      return input.value;
    });
  }

  function courseScopeText(levels, privateLesson, language) {
    var levelText = levels.length ? levels.join(" + ") : "";
    if (!privateLesson) {
      return levelText || "—";
    }
    var privateText = language === "de" ? "Einzelunterricht" : "Özel ders";
    return levelText ? levelText + " · " + privateText : privateText;
  }

  function statementText(state, language, fullName, salutation) {
    if (language === "de") {
      var namedPerson = (salutation ? salutation + " " : "") + fullName;
      if (state.courseStatus === "registered") {
        return "Hiermit wird bestätigt, dass " + namedPerson + " für den nachstehend aufgeführten, noch nicht begonnenen Deutschkurs der AYDA Dil Akademisi angemeldet ist.";
      }
      if (state.courseStatus === "ongoing") {
        return "Hiermit wird bestätigt, dass " + namedPerson + " an dem nachstehend aufgeführten Deutschkurs der AYDA Dil Akademisi teilnimmt.";
      }
      return "Hiermit wird bestätigt, dass " + namedPerson + " an dem nachstehend aufgeführten Deutschkurs der AYDA Dil Akademisi teilgenommen hat.";
    }

    if (state.courseStatus === "registered") {
      return "İşbu belge, " + fullName + " adlı kursiyerin AYDA Dil Akademisi tarafından yürütülecek aşağıda bilgileri belirtilen Almanca eğitim programına kayıtlı olduğunu teyit etmek amacıyla düzenlenmiştir.";
    }
    if (state.courseStatus === "ongoing") {
      return "İşbu belge, " + fullName + " adlı kursiyerin AYDA Dil Akademisi tarafından yürütülen aşağıda bilgileri belirtilen Almanca eğitim programına devam etmekte olduğunu teyit etmek amacıyla düzenlenmiştir.";
    }
    return "İşbu belge, " + fullName + " adlı kursiyerin AYDA Dil Akademisi tarafından yürütülen aşağıda bilgileri belirtilen Almanca eğitim programına katıldığını teyit etmek amacıyla düzenlenmiştir.";
  }

  function readState() {
    return {
      salutation: selectedValue("salutation"),
      fullName: form.elements.fullName.value.trim(),
      tcNumber: form.elements.tcNumber.value.trim(),
      address: form.elements.address.value.trim(),
      levels: selectedLevels(),
      privateLesson: form.elements.privateLesson.checked,
      courseNameTr: form.elements.courseNameTr.value.trim(),
      courseNameDe: form.elements.courseNameDe.value.trim(),
      startDate: form.elements.startDate.value,
      endDate: form.elements.endDate.value,
      courseDuration: form.elements.courseDuration.value,
      lessonDays: selectedDays(),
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
    var title = isGerman ? (state.courseNameDe || courseTitle(state.levels, state.privateLesson, "de")) : (state.courseNameTr || courseTitle(state.levels, state.privateLesson, "tr"));
    var salutation = state.salutation === "Herr" || state.salutation === "Frau" ? state.salutation : "";
    var issueLocale = isGerman ? "de-DE" : "tr-TR";
    var issueKey = isGerman ? "issueDateDe" : "issueDateTr";

    setPageValue(page, "fullName", state.fullName || fullNameFallback);
    setPageValue(page, "tcNumber", state.tcNumber || "—");
    setPageValue(page, "address", state.address || "—");
    setPageValue(page, "level", courseScopeText(state.levels, state.privateLesson, isGerman ? "de" : "tr"));
    setPageValue(page, "documentNumber", state.documentNumber || "—");
    setPageValue(page, issueKey, formatDate(state.issueDate, issueLocale));
    setPageValue(page, "authorizedName", state.authorizedName || authorizedFallback);

    if (isGerman) {
      setPageValue(page, "salutationDe", salutation);
      setPageValue(page, "statementDe", statementText(state, "de", state.fullName || fullNameFallback, salutation));
      setPageValue(page, "footnoteDe", state.courseStatus === "registered" ? "Diese Bescheinigung bestätigt ausschließlich die Kursanmeldung und stellt kein offizielles Sprachprüfungszertifikat dar." : "Diese Bescheinigung bestätigt ausschließlich die Kursteilnahme und stellt kein offizielles Sprachprüfungszertifikat dar.");
      setPageValue(page, "courseNameDe", title || "Deutsch als Fremdsprache");
      setPageValue(page, "courseDatesDe", formatDateRange(state, "de"));
      setPageValue(page, "courseDurationDe", courseDurationText(weeks, "de"));
      setPageValue(page, "lessonDaysDe", formatDays(state.lessonDays, "de"));
      setPageValue(page, "educationTypeDe", educationTypes[state.educationType] ? educationTypes[state.educationType].de : "—");
      setPageValue(page, "courseStatusDe", courseStatuses[state.courseStatus] ? courseStatuses[state.courseStatus].de : "—");
      setPageValue(page, "authorizedTitleDe", state.authorizedTitleDe || "Kursleitung");
    } else {
      setPageValue(page, "statementTr", statementText(state, "tr", state.fullName || fullNameFallback, salutation));
      setPageValue(page, "footnoteTr", state.courseStatus === "registered" ? "Bu belge kurs kaydını teyit eder; resmî dil sınavı sertifikası değildir." : "Bu belge kurs katılımını teyit eder; resmî dil sınavı sertifikası değildir.");
      setPageValue(page, "courseNameTr", title || "Almanca Eğitim Programı");
      setPageValue(page, "courseDatesTr", formatDateRange(state, "tr"));
      setPageValue(page, "courseDurationTr", courseDurationText(weeks, "tr"));
      setPageValue(page, "lessonDaysTr", formatDays(state.lessonDays, "tr"));
      setPageValue(page, "educationTypeTr", educationTypes[state.educationType] ? educationTypes[state.educationType].tr : "—");
      setPageValue(page, "courseStatusTr", courseStatuses[state.courseStatus] ? courseStatuses[state.courseStatus].tr : "—");
      setPageValue(page, "authorizedTitleTr", state.authorizedTitleTr || "Kurs Yönetimi");
    }

  }

  function render() {
    var state = readState();
    var trPage = document.querySelector('[data-page="tr"] .document-page');
    var dePage = document.querySelector('[data-page="de"] .document-page');
    renderPage(trPage, state, "tr");
    renderPage(dePage, state, "de");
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
    var levelInputs = form.querySelectorAll('input[name="levels"]');
    var privateLessonInput = form.elements.privateLesson;
    var dateError = document.getElementById("date-error");

    clearValidation();

    if (!state.fullName) {
      errors.push({ input: fullNameInput, message: "Ad Soyad alanını doldurun." });
      setFieldError(fullNameInput, document.getElementById("full-name-error"), "Ad Soyad alanı zorunludur.");
    }

    if (state.tcNumber && !/^\d{11}$/.test(state.tcNumber)) {
      errors.push({ input: tcInput, message: "T.C. Kimlik No 11 rakam olmalıdır." });
      setFieldError(tcInput, document.getElementById("tc-number-error"), "11 rakam girin.");
    }

    if (!state.levels.length && !state.privateLesson) {
      errors.push({ input: levelInputs[0], message: "En az bir seviye veya Özel ders seçeneğini seçin." });
      document.getElementById("level-error").textContent = "En az bir seviye seçin veya Özel ders seçeneğini işaretleyin.";
      levelInputs.forEach(function (input) { input.setAttribute("aria-invalid", "true"); });
      privateLessonInput.setAttribute("aria-invalid", "true");
    }

    var startDate = parseInputDate(state.startDate);
    var endDate = parseInputDate(state.endDate);
    if (startDate && endDate && startDate > endDate) {
      errors.push({ input: startInput, message: "Başlangıç tarihi bitiş tarihinden sonra olamaz." });
      setFieldError(startInput, dateError, "Başlangıç tarihi bitiş tarihinden sonra olamaz.");
      endInput.setAttribute("aria-invalid", "true");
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

  function setCopyStatus(message, isError) {
    var status = document.getElementById("copy-request-status");
    status.textContent = message;
    status.classList.toggle("copy-request__status--error", Boolean(isError));
  }

  function fallbackCopy(textarea) {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    var copied = document.execCommand("copy");
    window.getSelection().removeAllRanges();
    return copied;
  }

  function copyStudentRequest() {
    var textarea = document.getElementById("student-request-text");
    var message = textarea.value.trim();
    if (!message) {
      setCopyStatus("Kopyalanacak mesaj boş.", true);
      return;
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(message).then(function () {
        setCopyStatus("Mesaj kopyalandı.", false);
      }).catch(function () {
        try {
          var copied = fallbackCopy(textarea);
          setCopyStatus(copied ? "Mesaj kopyalandı." : "Mesaj kopyalanamadı; metni elle seçebilirsiniz.", !copied);
        } catch (error) {
          setCopyStatus("Mesaj kopyalanamadı; metni elle seçebilirsiniz.", true);
        }
      });
      return;
    }

    try {
      var copied = fallbackCopy(textarea);
      setCopyStatus(copied ? "Mesaj kopyalandı." : "Mesaj kopyalanamadı; metni elle seçebilirsiniz.", !copied);
    } catch (error) {
      setCopyStatus("Mesaj kopyalanamadı; metni elle seçebilirsiniz.", true);
    }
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
      "startDate", "endDate", "educationType", "documentNumber",
      "issueDate", "authorizedName", "authorizedTitleTr", "authorizedTitleDe"
    ];

    textFields.forEach(function (name) {
      if (Object.prototype.hasOwnProperty.call(state, name) && form.elements[name]) {
        form.elements[name].value = state[name] == null ? "" : state[name];
      }
    });

    setRadio("salutation", state.salutation);
    setRadio("courseStatus", state.courseStatus);
    var savedLevels = Array.isArray(state.levels) ? state.levels : (state.level ? [state.level] : ["A1"]);
    form.querySelectorAll('input[name="levels"]').forEach(function (input) {
      input.checked = savedLevels.includes(input.value);
    });
    form.elements.privateLesson.checked = Boolean(state.privateLesson);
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
    var levels = selectedLevels();
    var privateLesson = form.elements.privateLesson.checked;
    form.elements.courseNameTr.value = courseTitle(levels, privateLesson, "tr");
    form.elements.courseNameDe.value = courseTitle(levels, privateLesson, "de");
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
    clearValidation();
    render();
    persistStateIfAllowed();
    setStatus("Belge numarası, tarih ve yetkili bilgileri başlangıç ayarlarına döndü.");
  }

  function clearEntireForm() {
    form.reset();
    form.elements.fullName.value = "";
    form.elements.tcNumber.value = "";
    form.elements.address.value = "";
    form.elements.startDate.value = "";
    form.elements.endDate.value = "";
    form.elements.authorizedName.value = "";
    updateCourseNames();
    updateDurationField();
    setStartupDefaults();
    rememberCheckbox.checked = false;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (ignored) {
      setStatus("Form temizlendi; tarayıcı yerel kaydı ayrıca temizleyemedi.");
    }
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

    if (event.target.name === "levels" || event.target.name === "privateLesson") {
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

    document.getElementById("copy-request-button").addEventListener("click", copyStudentRequest);

    document.getElementById("generate-button").addEventListener("click", function () {
      render();
      if (validateForm({ focus: true })) {
        previewPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        setStatus("Türkçe ve Almanca iki sayfalı belge hazır.");
      }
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

    window.addEventListener("resize", scalePreview);
    window.addEventListener("beforeprint", render);
    window.addEventListener("afterprint", function () {
      scalePreview();
      setStatus("Yazdırma işlemi tamamlandı veya kapatıldı.");
    });
  }

  function initialize() {
    setStartupDefaults();
    initializeEvents();
    var restored = restoreSavedState();
    updateDurationField();
    render();
    requestAnimationFrame(scalePreview);
    if (restored) {
      setStatus("Bu cihazda geçici olarak hatırlanan form geri yüklendi.");
    }
  }

  initialize();
})();

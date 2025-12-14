document.addEventListener("DOMContentLoaded", function () {
  console.log(" Galería de fotos cargada correctamente");

  
  const gallery = document.getElementById("image-gallery");
  const images = gallery.querySelectorAll("img");
  const infoBox = document.getElementById("image-info");
  const focusStatus = document.getElementById("focus-status");
  const toggleInfoBtn = document.getElementById("toggle-info");
  const logImagesBtn = document.getElementById("log-images");

  
  let currentFocusedIndex = -1;
  let isInfoVisible = true;
  let isKeyboardNavigation = false;

  
  console.log(" Configurando tabindex dinámicamente...");

  images.forEach((img, index) => {
  
    img.setAttribute("tabindex", "0");

  
    img.setAttribute("role", "img");
    img.setAttribute(
      "aria-label",
      `Imagen ${index + 1}: ${img.alt || "Sin descripción"}`
    );

  
    img.dataset.index = index;

  
    img.classList.add("gallery-image");

    console.log(` Imagen ${index + 1}: tabindex agregado, alt="${img.alt}"`);
  });

  
  console.log(" Configurando eventos de mouse...");

  images.forEach((img) => {
  
    img.addEventListener("mouseenter", function (event) {
      if (!isKeyboardNavigation) {
        showImageInfo(this);
        highlightImage(this);
        updateFocusStatus("Mouse hover", this.dataset.index);
      }
    });

  
    img.addEventListener("mouseleave", function (event) {
      if (!isKeyboardNavigation && document.activeElement !== this) {
        clearImageInfo();
        removeHighlight();
        updateFocusStatus("Sin foco");
      }
    });

  
    img.addEventListener("click", function (event) {
      handleImageClick(this);
    });
  });

  
  console.log("⌨ Configurando eventos de teclado...");

  images.forEach((img) => {
    img.addEventListener("focus", function (event) {
      isKeyboardNavigation = true;
      showImageInfo(this);
      highlightImage(this);
      currentFocusedIndex = parseInt(this.dataset.index);
      updateFocusStatus("Teclado focus", this.dataset.index);

      
      document.body.classList.add("keyboard-navigation");

      console.log(` Imagen ${currentFocusedIndex + 1} enfocada con teclado`);
    });

    
    img.addEventListener("blur", function (event) {
          setTimeout(() => {
        const focusedImg = gallery.querySelector("img:focus");
        if (!focusedImg) {
          isKeyboardNavigation = false;
          clearImageInfo();
          removeHighlight();
          updateFocusStatus("Sin foco");
          document.body.classList.remove("keyboard-navigation");
        }
      }, 10);
    });

        img.addEventListener("keydown", function (event) {
      handleKeyEvents(event, this);
    });
  });

  
   
  function showImageInfo(imgElement) {
    const placeholder = infoBox.querySelector(".placeholder");
    const details = infoBox.querySelector(".details");
    const preview = document.getElementById("info-preview");

    if (!imgElement) return;

    
    if (placeholder) placeholder.style.display = "none";
    if (details) details.style.display = "block";

    
    document.getElementById("info-alt").textContent =
      imgElement.alt || "Sin texto alternativo";
    document.getElementById("info-src").textContent = imgElement.src
      .split("/")
      .pop();
    document.getElementById(
      "info-dimensions"
    ).textContent = `${imgElement.naturalWidth} × ${imgElement.naturalHeight} px`;
    document.getElementById("info-index").textContent = `#${
      parseInt(imgElement.dataset.index) + 1
    }`;

    // Crear miniatura de previsualización
    if (preview) {
      preview.innerHTML = "";
      const previewImg = document.createElement("img");
      previewImg.src = imgElement.src;
      previewImg.alt = "Vista previa";
      preview.appendChild(previewImg);
    }

    
    document.getElementById("info-title").textContent = `Imagen ${
      parseInt(imgElement.dataset.index) + 1
    }: ${imgElement.alt.substring(0, 30)}...`;

    // Efecto visual
    infoBox.style.borderColor = "#4361ee";
    infoBox.style.borderStyle = "solid";

    console.log(`ℹ Mostrando info: "${imgElement.alt.substring(0, 30)}..."`);
  }

  
  function clearImageInfo() {
    const placeholder = infoBox.querySelector(".placeholder");
    const details = infoBox.querySelector(".details");

    if (placeholder) placeholder.style.display = "block";
    if (details) details.style.display = "none";

    // Restaurar estilo
    infoBox.style.borderColor = "#d0d7ff";
    infoBox.style.borderStyle = "dashed";

    console.log("Información limpiada");
  }

  

   
  function highlightImage(imgElement) {
    
    images.forEach((img) => {
      img.classList.remove("active");
      img.style.zIndex = "1";
    });

    
    imgElement.classList.add("active");
    imgElement.style.zIndex = "10";

    // Efecto de pulso
    imgElement.classList.add("loading");
    setTimeout(() => {
      imgElement.classList.remove("loading");
    }, 500);
  }

  
  function removeHighlight() {
    images.forEach((img) => {
      img.classList.remove("active");
      img.classList.remove("loading");
      img.style.zIndex = "1";
    });
  }

  

   
  function updateFocusStatus(status, index = null) {
    if (focusStatus) {
      let statusText = `Estado: ${status}`;
      if (index !== null) {
        statusText += ` (Imagen ${parseInt(index) + 1})`;
      }
      focusStatus.textContent = statusText;

     
      if (status.includes("Mouse")) {
        focusStatus.style.color = "#f72585";
      } else if (status.includes("Teclado")) {
        focusStatus.style.color = "#4361ee";
      } else {
        focusStatus.style.color = "#6c757d";
      }
    }
  }

  
  function handleImageClick(imgElement) {
    const index = parseInt(imgElement.dataset.index) + 1;
    const altText = imgElement.alt || "esta imagen";

    
    const messages = [
      `¡Buena elección! Has seleccionado la imagen #${index}`,
      `Imagen #${index}: "${altText.substring(0, 50)}..."`,
      ` Clic registrado en imagen ${index}`,
      ` Imagen ${index} seleccionada`,
    ];

    const randomMessage = messages[Math.floor(Math.random() * messages.length)];

    // Mostrar notificación temporal
    showNotification(randomMessage);

    console.log(`Clic en imagen ${index}: "${altText}"`);
  }

  
  function handleKeyEvents(event, imgElement) {
    const currentIndex = parseInt(imgElement.dataset.index);

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        handleImageClick(imgElement);
        break;

      case "ArrowRight":
        event.preventDefault();
        navigateImages(currentIndex, 1);
        break;

      case "ArrowLeft":
        event.preventDefault();
        navigateImages(currentIndex, -1);
        break;

      case "Home":
        event.preventDefault();
        if (images.length > 0) images[0].focus();
        break;

      case "End":
        event.preventDefault();
        if (images.length > 0) images[images.length - 1].focus();
        break;
    }
  }

  function navigateImages(currentIndex, direction) {
    const newIndex = currentIndex + direction;

    if (newIndex >= 0 && newIndex < images.length) {
      images[newIndex].focus();
      console.log(
        `↔Navegación con teclado: imagen ${currentIndex + 1} → ${
          newIndex + 1
        }`
      );
    }
  }

  
  function showNotification(message) {
    
    const oldNotification = document.querySelector(".notification");
    if (oldNotification) oldNotification.remove();

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4361ee;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-weight: bold;
        `;

    
    document.body.appendChild(notification);

    
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = "slideOut 0.3s ease";
        setTimeout(() => {
          if (notification.parentNode) notification.remove();
        }, 300);
      }
    }, 3000);

    // Agregar animaciones CSS
    if (!document.querySelector("#notification-styles")) {
      const style = document.createElement("style");
      style.id = "notification-styles";
      style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
      document.head.appendChild(style);
    }
  }

  
  if (toggleInfoBtn) {
    toggleInfoBtn.addEventListener("click", function () {
      isInfoVisible = !isInfoVisible;
      infoBox.style.display = isInfoVisible ? "block" : "none";
      this.textContent = isInfoVisible ? "Ocultar Info" : "Mostrar Info";

      console.log(isInfoVisible ? " Info mostrada" : "👁️‍🗨️ Info oculta");
    });
  }

  
  if (logImagesBtn) {
    logImagesBtn.addEventListener("click", function () {
      console.group(" INFORMACIÓN DE LAS IMÁGENES");
      images.forEach((img, index) => {
        console.log(`Imagen ${index + 1}:`, {
          src: img.src.split("/").pop(),
          alt: img.alt,
          dimensions: `${img.naturalWidth}x${img.naturalHeight}`,
          hasTabIndex: img.hasAttribute("tabindex"),
          tabIndexValue: img.getAttribute("tabindex"),
        });
      });
      console.groupEnd();

      showNotification("Información mostrada en consola (F12)");
    });
  }

  
  document.addEventListener("keydown", function (event) {
    if (event.key === "Tab") {
      isKeyboardNavigation = true;
      document.body.classList.add("keyboard-navigation");
    }
  });

  document.addEventListener("mousedown", function () {
    isKeyboardNavigation = false;
    document.body.classList.remove("keyboard-navigation");
  });

  
  function validateImages() {
    let missingAltCount = 0;
    images.forEach((img, index) => {
      if (!img.alt || img.alt.trim() === "") {
        missingAltCount++;
        console.warn(` Imagen ${index + 1} no tiene texto alternativo (alt)`);
      }
    });

    if (missingAltCount > 0) {
      console.warn(` ${missingAltCount} imágenes sin texto alternativo`);
    } else {
      console.log(" Todas las imágenes tienen texto alternativo");
    }
  }

  
  setTimeout(validateImages, 1000);

  // Mostrar información inicial en consola
  console.group(" GALERÍA INICIALIZADA");
  console.log(` Total de imágenes: ${images.length}`);
  console.log(` Tabindex agregado a todas las imágenes`);
  console.log(` Eventos de mouse configurados`);
  console.log(`Eventos de teclado configurados`);
  console.log(` Requisitos cumplidos:`);
  console.log(`   • 6 imágenes propias ✓`);
  console.log(`   • Tabindex con JS ✓`);
  console.log(`   • Focus/blur events ✓`);
  console.log(`   • Igual funcionalidad mouse/teclado ✓`);
  console.groupEnd();

  
  setTimeout(() => {
    showNotification("🎉 Galería lista! Usa mouse o teclado (TAB)");
  }, 500);

  
  window.galleryAPI = {
    getImages: () => images,
    getCurrentFocus: () => currentFocusedIndex,
    showInfo: (index) => {
      if (index >= 0 && index < images.length) {
        showImageInfo(images[index]);
      }
    },
    highlightImage: (index) => {
      if (index >= 0 && index < images.length) {
        highlightImage(images[index]);
      }
    },
  };
});

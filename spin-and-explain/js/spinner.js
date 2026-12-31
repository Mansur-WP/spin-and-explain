
const REEL_ITEM_HEIGHT = 92;

function animateReel(track, availableTopics, winner) {
  return new Promise((resolve, reject) => {
    if (!track || !Array.isArray(availableTopics) || !availableTopics.length) {
      reject(new Error("Spinner elements or topics are missing."));
      return;
    }

    const viewport = track.parentElement;

    if (!viewport) {
      reject(new Error("Reel viewport not found."));
      return;
    }

    const winnerIndex = 36;
    const reelItems = [];

    for (let i = 0; i <= winnerIndex + 4; i++) {
      const topic = i === winnerIndex
        ? winner
        : availableTopics[
            Math.floor(Math.random() * availableTopics.length)
          ];

      reelItems.push(topic);
    }

    track.getAnimations().forEach(animation => animation.cancel());

    track.style.transform = "translateY(0px)";

    track.innerHTML = reelItems.map(topic => `
      <div class="reel-item">
        <span>${escapeHTML(topic)}</span>
      </div>
    `).join("");

    requestAnimationFrame(() => {
      const viewportHeight = viewport.clientHeight;
      const centerOffset = (viewportHeight - REEL_ITEM_HEIGHT) / 2;
      const distance = winnerIndex * REEL_ITEM_HEIGHT - centerOffset;

      const animation = track.animate(
        [
          { transform: "translateY(0px)" },
          { transform: `translateY(-${distance}px)` }
        ],
        {
          duration: 5500,
          easing: "cubic-bezier(0.08, 0.72, 0.12, 1)",
          fill: "forwards"
        }
      );

      animation.onfinish = () => {
        track.style.transform = `translateY(-${distance}px)`;
        animation.cancel();
        resolve();
      };

      animation.oncancel = () => {
        reject(new Error("Spinner animation was cancelled."));
      };
    });
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

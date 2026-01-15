// === Animation des étoiles ===
class Star {
    constructor(canvas) {
        this.canvas = canvas;
        this.reset();
    }

    reset() {
        this.x = Math.random() * this.canvas.width;
        this.y = Math.random() * this.canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.5;
        this.glowIntensity = Math.random();
        this.glowSpeed = Math.random() * 0.02 + 0.01;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0) this.x = this.canvas.width;
        if (this.x > this.canvas.width) this.x = 0;
        if (this.y < 0) this.y = this.canvas.height;
        if (this.y > this.canvas.height) this.y = 0;

        this.glowIntensity += this.glowSpeed;
        if (this.glowIntensity > 1 || this.glowIntensity < 0) {
            this.glowSpeed *= -1;
        }
    }

    draw(ctx) {
        const glow = this.opacity * this.glowIntensity;
        
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${glow * 0.8})`);
        gradient.addColorStop(0.3, `rgba(173, 216, 230, ${glow * 0.4})`);
        gradient.addColorStop(1, 'rgba(173, 216, 230, 0)');
        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initStarAnimation() {
    const canvas = document.getElementById('starCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const stars = [];
    const starCount = 150;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    for (let i = 0; i < starCount; i++) {
        stars.push(new Star(canvas));
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        stars.forEach(star => {
            star.update();
            star.draw(ctx);
        });

        requestAnimationFrame(animate);
    }

    animate();
}

// === Gestion de la galerie d'images ===
async function loadGalleryImages() {
    const galleryGrid = document.querySelector('.gallery_grid');
    if (!galleryGrid) return;

    const galleryPath = 'css/Gallery/';
    let images = [];
    let usingPHP = false;

    // Essayer PHP d'abord
    try {
        const phpResponse = await fetch('get_images.php');
        if (phpResponse.ok) {
            const data = await phpResponse.json();
            if (data.images && Array.isArray(data.images)) {
                images = data.images;
                usingPHP = true;
                console.log('%c[✓] Mode PHP - Serveur connecté', 'color: #00ff00; font-weight: bold');
            }
        }
    } catch (error) {
        console.log('%c[!] Pas de serveur - Mode sans nom', 'color: #ffaa00; font-weight: bold');
    }

    // Si pas de PHP, essayer JSON
    if (!usingPHP) {
        try {
            const jsonResponse = await fetch(`${galleryPath}gallery.json`);
            if (jsonResponse.ok) {
                const data = await jsonResponse.json();
                images = data.images || [];
                console.log('%c[✓] Mode JSON chargé', 'color: #00ff00; font-weight: bold');
            }
        } catch (error) {
            console.log('%c[!] Aucune image trouvée', 'color: #ffaa00; font-weight: bold');
        }
    }

    // Vider la grille
    galleryGrid.innerHTML = '';

    if (images.length === 0) {
        // Aucune image - afficher message
        galleryGrid.style.display = 'flex';
        galleryGrid.style.alignItems = 'center';
        galleryGrid.style.justifyContent = 'center';
        
        const noImageMessage = document.createElement('div');
        noImageMessage.style.cssText = `
            color: rgba(212, 240, 255, 0.6);
            font-size: 1.4em;
            font-weight: 500;
            text-align: center;
            grid-column: 1 / -1;
            grid-row: 1 / -1;
        `;
        noImageMessage.textContent = 'Aucune image';
        galleryGrid.appendChild(noImageMessage);
    } else {
        // Afficher les images
        galleryGrid.style.display = 'grid';
        
        images.forEach(imageName => {
            const imagePath = galleryPath + imageName;
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery_item';
            galleryItem.style.position = 'relative';
            
            const img = document.createElement('img');
            img.src = imagePath;
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            img.alt = imageName;
            
            img.onerror = () => {
                galleryItem.style.display = 'none';
            };
            
            galleryItem.appendChild(img);
            
            // AFFICHER LE NOM si connecté à un serveur (PHP)
            if (usingPHP) {
                const nameLabel = document.createElement('div');
                nameLabel.textContent = imageName;
                nameLabel.style.cssText = `
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    background: rgba(0, 0, 0, 0.7);
                    color: #D4F0FF;
                    padding: 0.3em;
                    font-size: 0.7em;
                    text-align: center;
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                `;
                
                // Afficher au survol
                galleryItem.addEventListener('mouseenter', () => {
                    nameLabel.style.opacity = '1';
                });
                galleryItem.addEventListener('mouseleave', () => {
                    nameLabel.style.opacity = '0';
                });
                
                galleryItem.appendChild(nameLabel);
            }
            
            // Clic pour agrandir
            galleryItem.addEventListener('click', () => {
                const overlay = document.createElement('div');
                overlay.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.9);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    cursor: pointer;
                    gap: 1em;
                `;
                
                const bigImg = document.createElement('img');
                bigImg.src = imagePath;
                bigImg.style.maxWidth = '90%';
                bigImg.style.maxHeight = '85%';
                bigImg.style.objectFit = 'contain';
                
                overlay.appendChild(bigImg);
                
                // Afficher le nom en grand si serveur connecté
                if (usingPHP) {
                    const bigName = document.createElement('div');
                    bigName.textContent = imageName;
                    bigName.style.cssText = `
                        color: #D4F0FF;
                        font-size: 1.2em;
                        text-align: center;
                    `;
                    overlay.appendChild(bigName);
                }
                
                overlay.addEventListener('click', () => overlay.remove());
                document.body.appendChild(overlay);
            });
            
            galleryGrid.appendChild(galleryItem);
        });
        
        console.log(`%c[i] ${images.length} image(s) - ${usingPHP ? 'AVEC noms' : 'SANS noms'}`, 'color: #00aaff; font-weight: bold');
    }
}

// === Initialisation au chargement de la page ===
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initStarAnimation();
        loadGalleryImages();
    });
} else {
    initStarAnimation();
    loadGalleryImages();
}
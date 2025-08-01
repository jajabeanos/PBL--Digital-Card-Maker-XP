document.addEventListener('DOMContentLoaded', () => {
    const preview = document.getElementById('cardPreview');
    let isLoggedIn = false;

    // Check login status
    fetch('check_login.php')
        .then(response => response.json())
        .then(data => {
            isLoggedIn = data.loggedIn;
        })
        .catch(error => console.error('Error:', error));

    // Real-time preview updates
    document.querySelectorAll('input, textarea').forEach(element => {
        element.addEventListener('input', updatePreview);
    });

    function updatePreview() {
        const name = document.getElementById('nameInput').value || 'Your Name';
        const age = document.getElementById('ageInput').value || '--';
        const desc = document.getElementById('descInput').value || 'Your description here...';
        const bgColor = document.getElementById('bgColor').value;

        // Create image preview for file input
        let photoHTML = '';
        const photoInput = document.getElementById('photoInput');
        if (photoInput && photoInput.files && photoInput.files[0]) {
            const fileReader = new FileReader();
            fileReader.onload = function (e) {
                preview.querySelector('.card-photo').src = e.target.result;
            }
            fileReader.readAsDataURL(photoInput.files[0]);
            photoHTML = '<img class="card-photo" src="" alt="Your Photo">';
        } else {
            photoHTML = '<div class="card-photo-placeholder"><span>No Photo</span></div>';
        }

        preview.style.background = bgColor;
        preview.innerHTML = `
            <div class="card-content" style="background-color: ${bgColor};">
                <h2>${name}</h2>
                ${photoHTML}
                <p><strong>Age:</strong> ${age}</p>
                <p><strong>Description:</strong><br>${desc}</p>
                <div style="margin-top: 20px; border-top: 1px solid #ccc; padding-top: 10px; font-size: 12px; text-align: right;">
                    Created with Digital Card Maker XP
                </div>
            </div>
        `;
    }

    // Initialize photo input change handler
    const photoInput = document.getElementById('photoInput');
    if (photoInput) {
        photoInput.addEventListener('change', updatePreview);
    }

    // New card function
    window.newCard = () => {
        if (confirm('Create a new card? Any unsaved changes will be lost.')) {
            document.getElementById('nameInput').value = '';
            document.getElementById('ageInput').value = '';
            document.getElementById('descInput').value = '';
            document.getElementById('bgColor').value = '#ffffff';
            if (photoInput) {
                photoInput.value = '';
            }
            updatePreview();
        }
    };

    // Print card function
    window.printCard = () => {
        const printWindow = window.open('', '_blank');
        const cardContent = document.getElementById('cardPreview').innerHTML;

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Card Print</title>
                <style>
                    body { font-family: "Segoe UI", Tahoma, sans-serif; margin: 0; padding: 20px; }
                    .card-content { max-width: 500px; margin: 0 auto; border: 1px solid #ccc; padding: 20px; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1); }
                    .card-photo { max-width: 150px; max-height: 150px; display: block; margin: 15px 0; border: 5px solid white; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15); }
                    h2 { color: #0067b8; border-bottom: 2px solid #d1e0f1; padding-bottom: 5px; }
                </style>
            </head>
            <body>
                ${cardContent}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    // Save card implementation
    window.saveCard = async () => {
        if (!isLoggedIn) {
            alert('Please log in to save your card.');
            window.location.href = 'login.html';
            return;
        }

        if (confirm('Do you want to save this card?')) {
            // Show saving indicator
            const saveButton = document.querySelector('.toolbar-button:nth-child(2)');
            const originalText = saveButton.innerHTML;
            saveButton.innerHTML = `
                <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABGdBTUEAAK/INwWK6QAAABl0RVh0U29mdHdhcmUAQWRvYmUgSW1hZ2VSZWFkeXHJZTwAAAIySURBVDjLpVNLaxNRFP6STCYzaWpNJjVZpLRa0QguhCL1UbqoSKUKLiwFwb0u3PgPpAtxowvBhdAHCEVF8NG0RerCBumpkirG2iYz6SwymXku517HiOCmB86cO/d+3/nuuRdJCIHNPHJj6q8KHsv9Ve+iVuQz+Bm8k/monUm6WqYtlKbTi1t7pJQEJUmCZdv1ztJiNHLu5ImDp7/7/Wry7Owf6BDEFbIh0WjUOhGpQUF/KAQkZJQJezIJ13WFEHjuwfD7YqE4aBFUJxaL9cfj/SiXV+H3+xEKhWCaJigQmSyuFVamZ77tWG7b2O/ulfxdRPTooWz7cFVH4CfEPh9EUTB17SqCLVvhuA5eskx7PxaQyai+40WjVcWDR1PQdb3W+jIziVgsasGhSgQl2SCQYq2smCpKS2uwbR75Qh4vXr1APp/f4C8WixOUhMCAVcKx3r44ZFkmxgQMQ0cymdRAaeHyxUtHY7EYCoUCJiYmJulqL5VK/izLIpNkL9epXZFeUFUVqqrA59PgOC5ZYuI9VUwkEohEIjh/fvj0yMjIGJmvK5VdWG5Q11BVbZOk+vzPVrXUdR39/f2YmJy4RWBZymazV8j1x8UmDvgCfkhSrdKup0OqXnBZVJmUj8YPYNvQtqNmxBgkVLzzt1FoQi1JqiJqHKYG23ZAkjH26DFGR0fR19eHvr5eBINBsIcGwBR+ac2uNvJDJNz5CwjDMDmT2VsIfhNUjiOrgU3+mf8EGAAUFAYCR6NJRgAAAABJRU5ErkJggg==" alt="Save">
                Saving...
            `;

            const formData = new FormData();
            formData.append('cardData', JSON.stringify({
                title: 'New Card',
                background_type: document.getElementById('bgColor').value,
                name: document.getElementById('nameInput').value,
                age: document.getElementById('ageInput').value,
                description: document.getElementById('descInput').value
            }));

            const photoInput = document.getElementById('photoInput');
            if (photoInput && photoInput.files.length > 0) {
                formData.append('photo', photoInput.files[0]);
            }

            try {
                const response = await fetch('cardSave.php', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();

                if (result.success) {
                    // Show success animation
                    saveButton.innerHTML = `<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABGdBTUEAAK/INwWK6QAAABl0RVh0U29mdHdhcmUAQWRvYmUgSW1hZ2VSZWFkeXHJZTwAAAGrSURBVDjLvZPZLkNhFIV75zjvYm7VGFNCqoZUJ+roKUUpjRuqp61Wq0NKDMelGGqOxBSUIBKXWtWGZxAvobr8lWjChRgSF//dv9be+9trCwAI/vIE/26gXmviW5bqnrHHeAD4Cacr+XDLj1UIcQz9imnt5F1VJBwNQRaJ2iJBMS/7JkQSotcFA0lPDOA5DUnu33Z8MFi5JUqyCl6ZcLqbfwiLpWCvplwJoMxO8uhl6RxauuPPMXhujd7BE91KFIb4EiyYi4UswHu2dz2YVuq4hn/3mS0x1dY3jS0Vw/4thFMDj2hMyEYD7i4k/uWzuaMqvcJGsL7WRR5yhh7h9hIQzFZ+UNcdAmPqQyTcrrZD4G5dwTQ03Z+v9fJA/aXtLcQSxucCj/H33OFYpSAXxreejatN+atO1wrFAzhr+hkLAgfV2OCyxghHYMw5c9M0n2V5hH7DxTtW7Bz4uOcX" alt="Success">
                        Saved
                    `;

                    setTimeout(() => {
                        saveButton.innerHTML = originalText;
                    }, 2000);
                } else {
                    saveButton.innerHTML = originalText;
                    alert('Error saving card: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                saveButton.innerHTML = originalText;
                alert('Failed to save card. Please try again later.');
            }
        }
    };

    // Load card function
    window.loadCard = async () => {
        if (!isLoggedIn) {
            alert('Please log in to load cards.');
            window.location.href = 'login.html';
            return;
        }

        try {
            const response = await fetch('getCards.php');
            const cards = await response.json();

            if (cards.length === 0) {
                alert('No saved cards found.');
                return;
            }

            // Create a card selection modal
            const modal = document.createElement('div');
            modal.className = 'card-selection-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close-button">&times;</span>
                    <h2>Select a Card</h2>
                    <div class="cards-grid"></div>
                </div>
            `;

            document.body.appendChild(modal);

            const cardsGrid = modal.querySelector('.cards-grid');
            cards.forEach(card => {
                const cardElement = document.createElement('div');
                cardElement.className = 'card-thumbnail';
                cardElement.style.backgroundColor = card.background_type || '#ffffff';

                const photoUrl = card.photo_url ? card.photo_url : '';
                const photoHtml = photoUrl ?
                    `<img src="${photoUrl}" alt="Card Photo" class="thumbnail-img">` :
                    '<div class="no-photo">No Photo</div>';

                cardElement.innerHTML = `
                    ${photoHtml}
                    <div class="thumbnail-title">${card.name || 'Untitled'}</div>
                    <div class="thumbnail-date">Created: ${new Date(card.created_at).toLocaleDateString()}</div>
                `;

                cardElement.addEventListener('click', () => {
                    loadCardData(card);
                    modal.remove();
                });

                cardsGrid.appendChild(cardElement);
            });

            // Close button functionality
            const closeButton = modal.querySelector('.close-button');
            closeButton.addEventListener('click', () => {
                modal.remove();
            });

            // Close modal if clicked outside
            window.addEventListener('click', (event) => {
                if (event.target === modal) {
                    modal.remove();
                }
            });
        } catch (error) {
            console.error('Error loading cards:', error);
            alert('Failed to load cards. Please try again later.');
        }
    };

    function loadCardData(card) {
        document.getElementById('nameInput').value = card.name || '';
        document.getElementById('ageInput').value = card.age || '';
        document.getElementById('descInput').value = card.description || '';
        document.getElementById('bgColor').value = card.background_type || '#ffffff';

        // Reset photo input - we can't set file input values directly for security reasons
        const photoInput = document.getElementById('photoInput');
        if (photoInput) {
            photoInput.value = '';
        }

        updatePreview();

        // If there's a photo URL, set it in the preview
        if (card.photo_url) {
            const preview = document.getElementById('cardPreview');
            const photoElement = preview.querySelector('.card-photo') ||
                preview.querySelector('.card-photo-placeholder');

            if (photoElement) {
                const img = document.createElement('img');
                img.src = card.photo_url;
                img.alt = 'Your Photo';
                img.className = 'card-photo';
                photoElement.parentNode.replaceChild(img, photoElement);
            }
        }
    }

    // Export card as image function
    window.exportCard = () => {
        const cardElement = document.getElementById('cardPreview');

        // Use html2canvas library to convert the card to an image
        if (typeof html2canvas === 'undefined') {
            // If html2canvas isn't loaded, load it dynamically
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            script.onload = () => {
                convertCardToImage(cardElement);
            };
            document.head.appendChild(script);
        } else {
            convertCardToImage(cardElement);
        }
    };

    function convertCardToImage(element) {
        html2canvas(element).then(canvas => {
            // Create download link
            const link = document.createElement('a');
            link.download = 'my-digital-card.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    }

    // Share card function
    window.shareCard = () => {
        if (!isLoggedIn) {
            alert('Please log in to share your card.');
            window.location.href = 'login.html';
            return;
        }

        // First save the card if not already saved
        window.saveCard().then(() => {
            // Create share modal
            const modal = document.createElement('div');
            modal.className = 'share-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close-button">&times;</span>
                    <h2>Share Your Card</h2>
                    <div class="share-options">
                        <div class="share-option" data-platform="email">
                            <img src="icons/email.png" alt="Email">
                            <span>Email</span>
                        </div>
                        <div class="share-option" data-platform="facebook">
                            <img src="icons/facebook.png" alt="Facebook">
                            <span>Facebook</span>
                        </div>
                        <div class="share-option" data-platform="twitter">
                            <img src="icons/twitter.png" alt="Twitter">
                            <span>Twitter</span>
                        </div>
                        <div class="share-option" data-platform="link">
                            <img src="icons/link.png" alt="Copy Link">
                            <span>Copy Link</span>
                        </div>
                    </div>
                    <div class="share-link-container" style="display: none;">
                        <input type="text" id="shareLink" readonly>
                        <button id="copyLinkBtn">Copy</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Close button functionality
            const closeButton = modal.querySelector('.close-button');
            closeButton.addEventListener('click', () => {
                modal.remove();
            });

            // Share options functionality
            const shareOptions = modal.querySelectorAll('.share-option');
            shareOptions.forEach(option => {
                option.addEventListener('click', async () => {
                    const platform = option.getAttribute('data-platform');
                    const shareResponse = await fetch('generateShareLink.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ cardId: '12345' }) // This would be the actual card ID
                    });

                    const shareData = await shareResponse.json();
                    const shareUrl = shareData.shareUrl;

                    switch (platform) {
                        case 'email':
                            window.location.href = `mailto:?subject=Check out my digital card&body=I created a digital card. Check it out: ${shareUrl}`;
                            break;
                        case 'facebook':
                            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
                            break;
                        case 'twitter':
                            window.open(`https://twitter.com/intent/tweet?text=Check out my digital card&url=${encodeURIComponent(shareUrl)}`, '_blank');
                            break;
                        case 'link':
                            const linkContainer = modal.querySelector('.share-link-container');
                            const linkInput = document.getElementById('shareLink');
                            linkContainer.style.display = 'flex';
                            linkInput.value = shareUrl;

                            const copyBtn = document.getElementById('copyLinkBtn');
                            copyBtn.addEventListener('click', () => {
                                linkInput.select();
                                document.execCommand('copy');
                                copyBtn.textContent = 'Copied!';
                                setTimeout(() => {
                                    copyBtn.textContent = 'Copy';
                                }, 2000);
                            });
                            break;
                    }
                });
            });

            // Close modal if clicked outside
            window.addEventListener('click', (event) => {
                if (event.target === modal) {
                    modal.remove();
                }
            });
        }).catch(error => {
            console.error('Error before sharing:', error);
            alert('Failed to prepare card for sharing. Please try again.');
        });
    };

    // Initialize the preview on load
    updatePreview();
});
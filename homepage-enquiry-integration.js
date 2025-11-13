// Homepage Enquiry Integration
document.addEventListener('DOMContentLoaded', function() {
    console.log('Homepage enquiry integration loaded');
    
    // Make sure enquiryManager is available
    if (typeof enquiryManager === 'undefined') {
        console.error('EnquiryManager not found! Make sure enquiry-manager.js is loaded first.');
        return;
    }

    // Handle Make Enquiry Form
    const makeEnquiryBtn = document.getElementById('makeEnquiryBtn');
    const enquiryModal = document.getElementById('enquiryModal');
    const enquiryForm = document.getElementById('enquiryForm');
    const enquiryCloseBtn = document.getElementById('enquiryCloseBtn');
    const enquiryCancelBtn = document.getElementById('enquiryCancelBtn');

    if (makeEnquiryBtn && enquiryModal) {
        makeEnquiryBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'false');
            enquiryModal.style.display = 'flex';
        });
    }

    if (enquiryCloseBtn) {
        enquiryCloseBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'true');
            enquiryModal.style.display = 'none';
        });
    }

    if (enquiryCancelBtn) {
        enquiryCancelBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'true');
            enquiryModal.style.display = 'none';
        });
    }

    if (enquiryForm) {
        enquiryForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Enquiry form submitted');
            
            const formData = {
                name: this.name.value,
                email: this.email.value,
                phone: this.phone.value,
                message: this.message.value
            };

            console.log('Form data:', formData);

            const result = await enquiryManager.saveEnquiry(formData, 'makeEnquiry');
            
            console.log('Save result:', result);
            
            if (result.success) {
                alert('Thank you for your enquiry! We will get back to you soon.');
                enquiryForm.reset();
                enquiryModal.setAttribute('aria-hidden', 'true');
                enquiryModal.style.display = 'none';
            } else {
                alert('Failed to submit enquiry. Please try again.');
            }
        });
    }

    // Handle Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Contact form submitted');
            
            const formData = {
                name: this.name.value,
                email: this.email.value,
                phone: this.phone.value,
                subject: this.subject ? this.subject.value : '',
                message: this.message.value
            };

            console.log('Contact form data:', formData);

            const result = await enquiryManager.saveEnquiry(formData, 'contact');
            
            console.log('Contact save result:', result);
            
            if (result.success) {
                alert('Thank you for contacting us! We will respond shortly.');
                contactForm.reset();
            } else {
                alert('Failed to send message. Please try again.');
            }
        });
    }

    // Log current enquiries for debugging
    console.log('Current enquiries in storage:', enquiryManager.getLocalEnquiries());
});
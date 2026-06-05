document.addEventListener('DOMContentLoaded', () => {
  
  // --- LOADER ---
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    // Trigger initial animations
    document.querySelectorAll('.reveal-up').forEach((el, index) => {
      if (index < 5) { // Only animate above-fold elements immediately
        setTimeout(() => {
          el.classList.add('active');
        }, 300 + (index * 150));
      }
    });
  }, 1500);

  // --- NAVIGATION & MOBILE MENU ---
  const navbar = document.getElementById('navbar');
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.add('scrolled'); // keep it dark for now as per design
      // navbar.classList.remove('scrolled');
    }
  });

  // Init nav state
  if (window.scrollY > 50) navbar.classList.add('scrolled');

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // --- SCROLL REVEAL ANIMATIONS ---
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Run once
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // --- STORYBOOK PAGINATION ---
  const storyPages = document.querySelectorAll('.story-page');
  const pageDots = document.querySelectorAll('.page-dot');
  const prevBtn = document.getElementById('story-prev');
  const nextBtn = document.getElementById('story-next');
  let currentPage = 0;
  const maxPage = storyPages.length - 1;

  function goToPage(index) {
    if (index < 0 || index > maxPage) return;
    
    const direction = index > currentPage ? 'next' : 'prev';
    
    storyPages.forEach((page, i) => {
      page.classList.remove('active', 'prev-leave');
      if (i === index) {
        page.classList.add('active');
      } else if (direction === 'next' && i < index) {
        page.classList.add('prev-leave');
      }
    });

    pageDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });

    currentPage = index;
    
    // Update button states (optional visual cues)
    prevBtn.style.opacity = currentPage === 0 ? '0.5' : '1';
    nextBtn.style.opacity = currentPage === maxPage ? '0.5' : '1';
  }

  pageDots.forEach((dot, index) => {
    dot.addEventListener('click', () => goToPage(index));
  });

  prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn.addEventListener('click', () => goToPage(currentPage + 1));

  // --- REVIEWS SLIDER ---
  const reviewsTrack = document.getElementById('reviews-track');
  const reviewCards = document.querySelectorAll('.review-card');
  const reviewDots = document.querySelectorAll('.rev-dot');
  let currentReview = 0;
  let reviewInterval;

  function goToReview(index) {
    currentReview = index;
    reviewsTrack.style.transform = `translateX(-${index * 100}%)`;
    
    reviewCards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });
    
    reviewDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  function nextReview() {
    let next = currentReview + 1;
    if (next >= reviewCards.length) next = 0;
    goToReview(next);
  }

  reviewDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToReview(index);
      resetReviewTimer();
    });
  });

  function startReviewTimer() {
    reviewInterval = setInterval(nextReview, 5000);
  }

  function resetReviewTimer() {
    clearInterval(reviewInterval);
    startReviewTimer();
  }

  // Initialize reviews
  goToReview(0);
  startReviewTimer();

  // --- INTERACTIVE MOUSE MOVEMENT (HERO) ---
  const hero = document.getElementById('hero');
  const heroBook = document.getElementById('hero-book');
  
  if (hero && heroBook) {
    hero.addEventListener('mousemove', (e) => {
      const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
      const yAxis = (window.innerHeight / 2 - e.pageY) / 25;
      
      // Update custom properties for the floating book
      heroBook.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });
    
    hero.addEventListener('mouseleave', () => {
      heroBook.style.transform = `rotateY(0deg) rotateX(0deg)`;
    });
  }

  // --- MAGIC PARTICLE CANVAS ---
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  
  let width, height;
  let particles = [];
  
  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  
  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 3 + 1;
      this.speedX = Math.random() * 1 - 0.5;
      this.speedY = Math.random() * 1 - 0.5;
      this.color = Math.random() > 0.5 ? 'rgba(255, 211, 53, 0.6)' : 'rgba(255, 140, 97, 0.4)';
      this.opacity = Math.random() * 0.5 + 0.1;
      this.pulseSpeed = Math.random() * 0.05 + 0.01;
      this.pulseDir = 1;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      // Pulse effect
      this.opacity += this.pulseSpeed * this.pulseDir;
      if (this.opacity >= 0.8 || this.opacity <= 0.1) {
        this.pulseDir *= -1;
      }
      
      // Wrap around edges
      if (this.x > width) this.x = 0;
      if (this.x < 0) this.x = width;
      if (this.y > height) this.y = 0;
      if (this.y < 0) this.y = height;
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color.replace(/[\d.]+\)$/g, `${this.opacity})`);
      ctx.fill();
    }
  }
  
  function initParticles() {
    particles = [];
    const numParticles = Math.min(window.innerWidth / 15, 100); // Scale with screen size
    for (let i = 0; i < numParticles; i++) {
      particles.push(new Particle());
    }
  }
  
  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    
    requestAnimationFrame(animateParticles);
  }
  
  initParticles();
  animateParticles();

  // Handle form submission simply
  const nlForm = document.getElementById('nl-form');
  if (nlForm) {
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('nl-email').value;
      const btn = document.getElementById('nl-submit');
      
      if (email) {
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Subscribed! ✨';
        btn.style.background = 'var(--accent-yellow)';
        btn.style.color = 'var(--bg-darker)';
        document.getElementById('nl-email').value = '';
        
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.style.color = '';
        }, 3000);
      }
    });
  }
});

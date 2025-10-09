 // Durations (in seconds)
        let workDuration = 25 * 60;
        let breakDuration = 5 * 60;
        let currentMode = 'work';  // 'work' or 'break'
        let timeLeft = workDuration;
        let timerInterval = null;
        // DOM elements
        const startBtn = document.getElementById('start');
        const pauseBtn = document.getElementById('pause');
        const resetBtn = document.getElementById('reset');
        const adjustBtn = document.getElementById('adjust');
        const timerDisplay = document.getElementById('timer');
        const modeLabel = document.getElementById('mode-label');
        const beepSound = document.getElementById('beep');
        const workInput = document.getElementById('work-input');
        const breakInput = document.getElementById('break-input');
        const modalStartBtn = document.getElementById('modalStartBtn');
        const actualContainer = document.querySelector('.actual-container');
        const progressCircle = document.querySelector('.progress-ring__circle');
        const timerProgress = document.querySelector('.timer-progress');

        // Create beep sound using Web Audio API
        function createBeepSound() {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 1.5);
            } catch (error) {
                console.log('Web Audio API failed:', error);
                throw error;
            }
        }

        // Play beep sound (fallback to audio element if Web Audio API fails)
        function playBeep() {
            try {
                createBeepSound();
            } catch (error) {
                // Fallback: try to play the audio element
                if (beepSound) {
                    beepSound.currentTime = 0;
                    beepSound.play().catch(e => console.log('Audio play failed:', e));
                }
            }
        }

        // Passive aggressive side quotes
        const sideQuotes = [
            "Oh look, someone's actually studying! *slow clap*",
            "Breaking news: Procrastination is not a study method.",
            "Your future self will thank you. Or haunt you. Your choice.",
            "Coffee can't solve everything, but it's a good start.",
            "Remember: Netflix will still be there after you're done. Probably."
        ];

        // Motivational quotes for break time
        const breakQuotes = [
            "Rest now, conquer later!",
            "Breaks boost your brain!",
            "You deserve this pause.",
            "Breathe. Reset. Go again!",
            "Great work! Recharge for more."
        ];
        let quoteElem = null;
        let sideQuoteElem = null;
        let quoteInterval = null;

        // Progress ring setup
        const RADIUS = 80;
        const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
        progressCircle.style.strokeDasharray = `${CIRCUMFERENCE}`;
        progressCircle.style.strokeDashoffset = `${CIRCUMFERENCE}`;

        // Helper: update the progress ring
        function updateProgressRing() {
            let total = (currentMode === 'work') ? workDuration : breakDuration;
            let percent = (total - timeLeft) / total;
            let offset = CIRCUMFERENCE * (1 - percent);
            progressCircle.style.strokeDashoffset = offset;
        }

        // Helper: show a motivational quote during break
        function showBreakQuote() {
            if (!quoteElem) {
                quoteElem = document.createElement('div');
                quoteElem.setAttribute('id', 'break-quote');
                quoteElem.setAttribute('aria-live', 'polite');
                quoteElem.style.marginTop = '10px';
                quoteElem.style.color = 'var(--cyan)';
                quoteElem.style.fontSize = '1.1rem';
                quoteElem.style.fontStyle = 'italic';
                quoteElem.style.minHeight = '1.5em';
                timerProgress.parentNode.appendChild(quoteElem);
            }
            const quote = breakQuotes[Math.floor(Math.random() * breakQuotes.length)];
            quoteElem.textContent = quote;
        }
        function hideBreakQuote() {
            if (quoteElem) quoteElem.textContent = '';
        }

        // Helper: show side quotes based on time intervals
        function showSideQuote() {
            if (!sideQuoteElem) {
                sideQuoteElem = document.getElementById('side-quote');
            }
            const quote = sideQuotes[Math.floor(Math.random() * sideQuotes.length)];
            sideQuoteElem.textContent = quote;
            sideQuoteElem.classList.add('show');
            
            setTimeout(() => {
                sideQuoteElem.classList.remove('show');
            }, 4000);
        }

        function startSideQuotes() {
            // Clear any existing intervals first
            stopSideQuotes();
            
            // Calculate 25% intervals for work duration
            const workTimeMs = workDuration * 1000; // Convert to milliseconds
            const quarterTime = workTimeMs / 4; // 25% of total work time
            
            // Show quote at 25% completion
            setTimeout(() => {
                if (currentMode === 'work' && timerInterval) {
                    showSideQuote();
                }
            }, quarterTime);
            
            // Show quote at 50% completion
            setTimeout(() => {
                if (currentMode === 'work' && timerInterval) {
                    showSideQuote();
                }
            }, quarterTime * 2);
            
            // Show quote at 75% completion
            setTimeout(() => {
                if (currentMode === 'work' && timerInterval) {
                    showSideQuote();
                }
            }, quarterTime * 3);
        }

        function stopSideQuotes() {
            if (quoteInterval) {
                clearInterval(quoteInterval);
                quoteInterval = null;
            }
            if (sideQuoteElem) {
                sideQuoteElem.classList.remove('show');
            }
        }

        // Show settings modal on load
        window.addEventListener('DOMContentLoaded', () => {
            const settingsModal = new bootstrap.Modal(document.getElementById('settingsModal'));
            settingsModal.show();
        });

        // Update the timer display (MM:SS)
        function updateTimerDisplay() {
            const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
            const seconds = String(timeLeft % 60).padStart(2, '0');
            timerDisplay.textContent = `${minutes}:${seconds}`;
            updateProgressRing();
        }



        // Start or resume the timer
        function startTimer() {
            modeLabel.textContent = (currentMode === 'work') ? 'Work Time' : 'Break Time';
            if (currentMode === 'break') {
                showBreakQuote();
                stopSideQuotes(); // Don't show side quotes during break
            } else {
                hideBreakQuote();
                startSideQuotes(); // Start side quotes during work
            }
            timerInterval = setInterval(() => {
                timeLeft--;
                updateTimerDisplay();
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    timerInterval = null; // Clear the interval reference
                    playBeep();
                    if (currentMode === 'work') {
                        // Work session finished: start break
                        currentMode = 'break';
                        timeLeft = breakDuration;
                        modeLabel.textContent = 'Break Time';
                        updateTimerDisplay();
                        startTimer();
                    } else {
                        // Break finished: pause after one complete cycle
                        currentMode = 'work';
                        timeLeft = workDuration;
                        updateTimerDisplay();
                        modeLabel.textContent = 'Work Time';
                        startBtn.textContent = 'Start';
                        startBtn.disabled = false;
                        pauseBtn.disabled = true;
                        resetBtn.disabled = false;
                        hideBreakQuote();
                        stopSideQuotes(); // Stop side quotes when cycle ends
                    }
                }
            }, 1000);
        }

        // Modal 'Start' button logic: set durations and begin
        modalStartBtn.addEventListener('click', () => {
            const workTime = parseInt(workInput.value) || 0;
            const breakTime = parseInt(breakInput.value) || 0;
            
            // Check if times are too short
            if (workTime < 1 || breakTime < 1) {
                const funnyMessages = [
                    "🤔 Less than 1 minute? Are you trying to break the speed record? Study more!",
                    "⏰ That's faster than my coffee break! Let's be serious - study more!",
                    "📚 1 minute? Even my cat studies longer than that! Study more!",
                    "💪 Come on, you can do better than that! Study more!"
                ];
                const randomMessage = funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
                alert(randomMessage);
                return;
            }
            
            workDuration = workTime * 60;
            breakDuration = breakTime * 60;
            timeLeft = workDuration;
            updateTimerDisplay();
            const settingsModal = bootstrap.Modal.getInstance(document.getElementById('settingsModal'));
            settingsModal.hide();
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            resetBtn.disabled = false;
            currentMode = 'work';
            modeLabel.textContent = 'Work Time';
            updateTimerDisplay();
            startTimer();
        });

        // Start/Resume button (for resuming after pause)
        startBtn.addEventListener('click', () => {
            startTimer();
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            resetBtn.disabled = false;
        });

        // Pause button
        pauseBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            timerInterval = null; // Clear the interval reference
            stopSideQuotes(); // Stop side quotes when paused
            startBtn.textContent = 'Resume';
            startBtn.disabled = false;
            pauseBtn.disabled = true;
        });

        // Reset button: stops everything and resets to initial state
        resetBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            timerInterval = null; // Clear the interval reference
            stopSideQuotes(); // Stop side quotes when reset
            currentMode = 'work';
            timeLeft = workDuration;
            updateTimerDisplay();
            modeLabel.textContent = 'Work Time';
            startBtn.textContent = 'Start';
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            resetBtn.disabled = true;
            hideBreakQuote();
        });

        // Adjust Settings button: refresh the page
        adjustBtn.addEventListener('click', () => {
            location.reload();
        });

        // Initialize display (no auto-start)
        updateTimerDisplay();
        modeLabel.textContent = 'Work Time';
        hideBreakQuote();

        // Side Animations
        function initSideAnimations() {
            // Floating elements animation (both sides)
            const floatingElements = document.querySelectorAll('.floating-element');
            floatingElements.forEach((element, index) => {
                gsap.to(element, {
                    y: -20,
                    rotation: 180,
                    duration: 4 + index,
                    repeat: -1,
                    yoyo: true,
                    ease: "power1.inOut",
                    delay: index * 0.3
                });
            });

            // Particle system
            function createParticle() {
                const particle = document.createElement('div');
                particle.className = 'particle';
                
                // Randomly choose left or right side
                const isLeft = Math.random() > 0.5;
                if (isLeft) {
                    particle.style.left = Math.random() * 150 + 30 + 'px';
                } else {
                    particle.style.right = Math.random() * 150 + 30 + 'px';
                }
                particle.style.top = Math.random() * window.innerHeight + 'px';
                document.getElementById('particles-container').appendChild(particle);

                gsap.to(particle, {
                    x: isLeft ? Math.random() * 50 : Math.random() * -50,
                    y: Math.random() * 50 - 25,
                    opacity: 0,
                    duration: 3 + Math.random() * 2,
                    onComplete: () => {
                        particle.remove();
                    }
                });
            }

            // Create particles periodically (less frequent)
            setInterval(createParticle, 3000);

            // Subtle pulsing effect for floating elements
            gsap.to(floatingElements, {
                scale: 1.1,
                duration: 2,
                repeat: -1,
                yoyo: true,
                ease: "power1.inOut",
                stagger: 0.5
            });
        }

        // Initialize side animations when page loads
        window.addEventListener('load', initSideAnimations);


import React, { useEffect, useRef } from 'react';

const CursorEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Check if device supports hover/fine pointer (Desktop/Laptop with mouse)
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // --- 1. Global Cursor Hide ---
    // We inject a style tag to aggressively hide the default cursor on ALL elements
    // to ensure a seamless custom cursor experience only on non-touch devices.
    const styleId = 'cursor-style-override';
    let styleElement = document.getElementById(styleId);
    if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = styleId;
        styleElement.innerHTML = `
            @media (hover: hover) and (pointer: fine) {
                * { cursor: none !important; }
                body, html { cursor: none !important; }
                a, button, input, select, textarea { cursor: none !important; }
            }
        `;
        document.head.appendChild(styleElement);
    }

    // --- 2. State & Physics Configuration ---
    let mouse = { x: width / 2, y: height / 2 };
    let trail: { x: number; y: number; age: number }[] = [];
    let particles: Particle[] = [];
    
    const TRAIL_LENGTH = 20;
    const COLORS = {
        gold: '#FFD700', // Pure Gold
        goldGlow: '#FFA500', // Orange Gold for glow
        moneyGreen: '#10B981', // Crisp Emerald
        takaPurple: '#8B5CF6', // Royal Purple for Taka
        sparkle: '#FFFFFF'
    };

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      symbol: string;
      size: number;
      color: string;
      rotation: number;
      rotationSpeed: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        
        const angle = Math.random() * Math.PI * 2;
        // explosive speed
        const speed = Math.random() * 6 + 3; 
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        // Physics properties
        this.life = 1.0;
        
        // Determine Symbol
        const rand = Math.random();
        if (rand < 0.4) {
            this.symbol = '$';
            this.color = COLORS.moneyGreen;
            this.size = Math.random() * 14 + 16; // 16-30px
        } else if (rand < 0.8) {
            this.symbol = '৳';
            this.color = COLORS.takaPurple; // Distinct color for Taka
            this.size = Math.random() * 14 + 16;
        } else {
            this.symbol = '✨';
            this.color = COLORS.gold;
            this.size = Math.random() * 10 + 10;
        }

        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Gravity simulation
        this.vy += 0.25; 
        
        // Air resistance / Friction
        this.vx *= 0.94;
        this.vy *= 0.94;
        
        this.rotation += this.rotationSpeed;
        this.life -= 0.02; // Fade out speed
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.font = `bold ${this.size}px "Segoe UI", sans-serif`;
        ctx.fillStyle = this.color;
        // Add a subtle shadow for depth
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 2;
        
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
        
        ctx.restore();
      }
    }

    // --- 3. Event Handlers ---
    const handleResize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    };

    const handleMouseMove = (e: MouseEvent) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        
        // Add point to trail
        trail.push({ x: mouse.x, y: mouse.y, age: 0 });
        
        // Only keep track if we move significantly to avoid dot piling
        if (trail.length > TRAIL_LENGTH) {
            trail.shift();
        }
    };

    const handleClick = (e: MouseEvent) => {
        // The "Boom" Effect
        const particleCount = 30;
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle(e.clientX, e.clientY));
        }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    let animationFrameId: number;

    // --- 4. Render Loop ---
    const render = () => {
        ctx.clearRect(0, 0, width, height);

        // A. Draw Trail (Liquid Gold Neon)
        if (trail.length > 1) {
            ctx.beginPath();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // Start from the oldest point
            ctx.moveTo(trail[0].x, trail[0].y);
            
            // Use quadratic bezier curves for smooth path
            for (let i = 1; i < trail.length - 1; i++) {
                const xc = (trail[i].x + trail[i + 1].x) / 2;
                const yc = (trail[i].y + trail[i + 1].y) / 2;
                ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
            }
            // Connect to the last known mouse position
            ctx.lineTo(trail[trail.length - 1].x, trail[trail.length - 1].y);

            // Styling for the trail
            ctx.shadowBlur = 15;
            ctx.shadowColor = COLORS.gold;
            ctx.strokeStyle = COLORS.gold;
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Reset shadow
            ctx.shadowBlur = 0;
            
            // Age the trail points
            for (let i = 0; i < trail.length; i++) {
                trail[i].age++;
            }
            trail = trail.filter(t => t.age < TRAIL_LENGTH);
        }

        // B. Draw Particles (Money Explosion)
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw(ctx);
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            }
        }

        // C. Draw The Cursor (Diamond Pointer)
        // We draw this last so it's always on top
        ctx.save();
        ctx.translate(mouse.x, mouse.y);

        // 1. The Precision Tip (Sparkle)
        // This is exactly at mouse.x, mouse.y for clicking accuracy
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = COLORS.sparkle;
        ctx.shadowColor = COLORS.sparkle;
        ctx.shadowBlur = 10;
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Rotating the sparkle slightly for life
        const sparkleRotation = (Date.now() / 100) % (Math.PI * 2);
        ctx.rotate(sparkleRotation);
        ctx.fillText('✦', 0, 0); 
        ctx.rotate(-sparkleRotation); // Reset rotation

        // 2. The Diamond Body
        // We position the diamond so its top-left corner feels like it's touching the sparkle
        ctx.rotate(-25 * Math.PI / 180); // Tilt -25 degrees for pointer look
        
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 4;
        
        ctx.font = '32px "Segoe UI Emoji", "Apple Color Emoji"'; 
        // Offset: X=6, Y=14 pushes the center of the diamond down-right, 
        // placing the top-left edge near (0,0)
        ctx.fillText('💎', 6, 14); 

        ctx.restore();

        animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('click', handleClick);
        cancelAnimationFrame(animationFrameId);
        if (styleElement) styleElement.remove();
        document.body.style.cursor = 'auto';
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-[9999]" 
    />
  );
};

export default CursorEffect;

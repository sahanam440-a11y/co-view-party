import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
  		colors: {
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
		keyframes: {
			'accordion-down': {
				from: {
					height: '0'
				},
				to: {
					height: 'var(--radix-accordion-content-height)'
				}
			},
			'accordion-up': {
				from: {
					height: 'var(--radix-accordion-content-height)'
				},
				to: {
					height: '0'
				}
			},
			'fade-in-up': {
				'0%': {
					opacity: '0',
					transform: 'translateY(20px)'
				},
				'100%': {
					opacity: '1',
					transform: 'translateY(0)'
				}
			},
			'float': {
				'0%, 100%': {
					transform: 'translateY(0) rotate(0deg)',
					opacity: '0.5'
				},
				'50%': {
					transform: 'translateY(-20px) rotate(180deg)',
					opacity: '1'
				}
			},
			'glow-pulse': {
				'0%, 100%': {
					opacity: '0.4',
					transform: 'scale(1)'
				},
				'50%': {
					opacity: '0.8',
					transform: 'scale(1.1)'
				}
			},
			'butterfly-float': {
				'0%, 100%': {
					transform: 'translateY(0) rotate(-2deg)'
				},
				'50%': {
					transform: 'translateY(-10px) rotate(2deg)'
				}
			},
			'wave-slow': {
				'0%': {
					transform: 'translateX(0) translateY(0)'
				},
				'50%': {
					transform: 'translateX(-25px) translateY(-10px)'
				},
				'100%': {
					transform: 'translateX(0) translateY(0)'
				}
			},
			'wave-medium': {
				'0%': {
					transform: 'translateX(0) translateY(0)'
				},
				'50%': {
					transform: 'translateX(30px) translateY(-15px)'
				},
				'100%': {
					transform: 'translateX(0) translateY(0)'
				}
			},
			'wave-fast': {
				'0%': {
					transform: 'translateX(0) translateY(0)'
				},
				'50%': {
					transform: 'translateX(-20px) translateY(-8px)'
				},
				'100%': {
					transform: 'translateX(0) translateY(0)'
				}
			},
			'float-orb-1': {
				'0%, 100%': {
					transform: 'translate(0, 0) scale(1)'
				},
				'33%': {
					transform: 'translate(30px, -20px) scale(1.1)'
				},
				'66%': {
					transform: 'translate(-20px, 10px) scale(0.95)'
				}
			},
			'float-orb-2': {
				'0%, 100%': {
					transform: 'translate(0, 0) scale(1)'
				},
				'33%': {
					transform: 'translate(-25px, 15px) scale(1.05)'
				},
				'66%': {
					transform: 'translate(15px, -25px) scale(0.98)'
				}
			},
			'float-orb-3': {
				'0%, 100%': {
					transform: 'translate(0, 0) scale(1)'
				},
				'50%': {
					transform: 'translate(20px, -30px) scale(1.15)'
				}
			},
			'line-draw': {
				'0%': {
					strokeDasharray: '0 1500',
					opacity: '0'
				},
				'50%': {
					opacity: '0.15'
				},
				'100%': {
					strokeDasharray: '1500 0',
					opacity: '0.1'
				}
			},
			'gradient-shift': {
				'0%': {
					backgroundPosition: '0% 50%'
				},
				'50%': {
					backgroundPosition: '100% 50%'
				},
				'100%': {
					backgroundPosition: '0% 50%'
				}
			},
			'twinkle': {
				'0%, 100%': {
					opacity: '0.3',
					transform: 'scale(1)'
				},
				'50%': {
					opacity: '1',
					transform: 'scale(1.2)'
				}
			},
			'moon-glow': {
				'0%, 100%': {
					opacity: '0.4',
					transform: 'scale(1)'
				},
				'50%': {
					opacity: '0.6',
					transform: 'scale(1.05)'
				}
			},
			'shooting-star': {
				'0%': {
					opacity: '0',
					transform: 'translateX(0) translateY(0)'
				},
				'10%': {
					opacity: '1'
				},
				'100%': {
					opacity: '0',
					transform: 'translateX(300px) translateY(300px)'
				}
			},
			'cloud-drift': {
				'0%': {
					transform: 'translateX(-100%)',
					opacity: '0'
				},
				'50%': {
					opacity: '1'
				},
				'100%': {
					transform: 'translateX(100vw)',
					opacity: '0'
				}
			},
			'cloud-drift-reverse': {
				'0%': {
					transform: 'translateX(100%)',
					opacity: '0'
				},
				'50%': {
					opacity: '1'
				},
				'100%': {
					transform: 'translateX(-100vw)',
					opacity: '0'
				}
			},
			'mountain-subtle': {
				'0%, 100%': {
					transform: 'translateY(0)'
				},
				'50%': {
					transform: 'translateY(-2px)'
				}
			},
			'aurora-wave-1': {
				'0%': {
					transform: 'skewY(-5deg) translateX(-10%) scaleY(1)',
					opacity: '0.6'
				},
				'25%': {
					transform: 'skewY(-3deg) translateX(5%) scaleY(1.2)',
					opacity: '0.8'
				},
				'50%': {
					transform: 'skewY(-7deg) translateX(10%) scaleY(0.9)',
					opacity: '0.5'
				},
				'75%': {
					transform: 'skewY(-4deg) translateX(-5%) scaleY(1.1)',
					opacity: '0.7'
				},
				'100%': {
					transform: 'skewY(-5deg) translateX(-10%) scaleY(1)',
					opacity: '0.6'
				}
			},
			'aurora-wave-2': {
				'0%': {
					transform: 'skewY(3deg) translateX(5%) scaleY(1)',
					opacity: '0.5'
				},
				'33%': {
					transform: 'skewY(5deg) translateX(-10%) scaleY(1.3)',
					opacity: '0.7'
				},
				'66%': {
					transform: 'skewY(2deg) translateX(8%) scaleY(0.8)',
					opacity: '0.4'
				},
				'100%': {
					transform: 'skewY(3deg) translateX(5%) scaleY(1)',
					opacity: '0.5'
				}
			},
			'aurora-wave-3': {
				'0%': {
					transform: 'skewY(-3deg) translateX(0%) scaleY(1)',
					opacity: '0.4'
				},
				'50%': {
					transform: 'skewY(-5deg) translateX(-8%) scaleY(1.2)',
					opacity: '0.6'
				},
				'100%': {
					transform: 'skewY(-3deg) translateX(0%) scaleY(1)',
					opacity: '0.4'
				}
			},
			'aurora-streak-1': {
				'0%, 100%': {
					transform: 'scaleY(1) translateY(0)',
					opacity: '0.3'
				},
				'25%': {
					transform: 'scaleY(1.3) translateY(-5%)',
					opacity: '0.6'
				},
				'50%': {
					transform: 'scaleY(0.8) translateY(5%)',
					opacity: '0.2'
				},
				'75%': {
					transform: 'scaleY(1.1) translateY(-3%)',
					opacity: '0.5'
				}
			},
			'aurora-streak-2': {
				'0%, 100%': {
					transform: 'scaleY(1) translateY(0)',
					opacity: '0.4'
				},
				'33%': {
					transform: 'scaleY(1.4) translateY(-8%)',
					opacity: '0.7'
				},
				'66%': {
					transform: 'scaleY(0.7) translateY(3%)',
					opacity: '0.3'
				}
			},
			'aurora-streak-3': {
				'0%, 100%': {
					transform: 'scaleY(1) translateY(0)',
					opacity: '0.35'
				},
				'40%': {
					transform: 'scaleY(1.2) translateY(-6%)',
					opacity: '0.55'
				},
				'80%': {
					transform: 'scaleY(0.9) translateY(2%)',
					opacity: '0.25'
				}
			},
			'wing-flap': {
				'0%, 100%': { transform: 'rotateY(0deg) scaleX(1)' },
				'50%': { transform: 'rotateY(60deg) scaleX(0.6)' }
			},
			'wing-flap-right': {
				'0%, 100%': { transform: 'rotateY(0deg) scaleX(1)' },
				'50%': { transform: 'rotateY(-60deg) scaleX(0.6)' }
			},
			'butterfly-fly': {
				'0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
				'25%': { transform: 'translateY(-8px) rotate(2deg)' },
				'50%': { transform: 'translateY(-4px) rotate(-1deg)' },
				'75%': { transform: 'translateY(-10px) rotate(1deg)' }
			}
		},
		animation: {
			'accordion-down': 'accordion-down 0.2s ease-out',
			'accordion-up': 'accordion-up 0.2s ease-out',
			'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
			'float': 'float 15s ease-in-out infinite',
			'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
			'butterfly-float': 'butterfly-float 4s ease-in-out infinite',
			'wave-slow': 'wave-slow 20s ease-in-out infinite',
			'wave-medium': 'wave-medium 15s ease-in-out infinite',
			'wave-fast': 'wave-fast 10s ease-in-out infinite',
			'float-orb-1': 'float-orb-1 25s ease-in-out infinite',
			'float-orb-2': 'float-orb-2 30s ease-in-out infinite',
			'gradient-shift': 'gradient-shift 3s linear infinite',
			'float-orb-3': 'float-orb-3 20s ease-in-out infinite',
			'line-draw': 'line-draw 3s ease-out forwards',
			'line-draw-delayed': 'line-draw 3s ease-out 0.5s forwards',
			'twinkle': 'twinkle 3s ease-in-out infinite',
			'moon-glow': 'moon-glow 4s ease-in-out infinite',
			'shooting-star': 'shooting-star 3s ease-out infinite',
			'cloud-drift': 'cloud-drift 60s linear infinite',
			'cloud-drift-reverse': 'cloud-drift-reverse 45s linear infinite',
			'mountain-subtle': 'mountain-subtle 8s ease-in-out infinite',
			'aurora-wave-1': 'aurora-wave-1 15s ease-in-out infinite',
			'aurora-wave-2': 'aurora-wave-2 20s ease-in-out infinite',
			'aurora-wave-3': 'aurora-wave-3 18s ease-in-out infinite',
			'aurora-streak-1': 'aurora-streak-1 8s ease-in-out infinite',
			'aurora-streak-2': 'aurora-streak-2 10s ease-in-out infinite',
			'aurora-streak-3': 'aurora-streak-3 12s ease-in-out infinite',
			'wing-flap': 'wing-flap 0.3s ease-in-out infinite',
			'wing-flap-right': 'wing-flap-right 0.3s ease-in-out infinite',
			'butterfly-fly': 'butterfly-fly 3s ease-in-out infinite'
		},
  		boxShadow: {
  			'2xs': 'var(--shadow-2xs)',
  			xs: 'var(--shadow-xs)',
  			sm: 'var(--shadow-sm)',
  			md: 'var(--shadow-md)',
  			lg: 'var(--shadow-lg)',
  			xl: 'var(--shadow-xl)',
  			'2xl': 'var(--shadow-2xl)'
  		},
  		fontFamily: {
  			sans: [
  				'DM Sans',
  				'ui-sans-serif',
  				'system-ui',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Segoe UI',
  				'Roboto',
  				'Helvetica Neue',
  				'Arial',
  				'Noto Sans',
  				'sans-serif'
  			],
  			serif: [
  				'Crimson Pro',
  				'ui-serif',
  				'Georgia',
  				'Cambria',
  				'Times New Roman',
  				'Times',
  				'serif'
  			],
  			mono: [
  				'SF Mono',
  				'ui-monospace',
  				'SFMono-Regular',
  				'Menlo',
  				'Monaco',
  				'Consolas',
  				'Liberation Mono',
  				'Courier New',
  				'monospace'
  			]
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

import React, { Component } from 'react';
import './App.css';

export default class Scene extends Component {
	constructor(props) {
		super(props);
		this.canvasRef = React.createRef();
		this.state = { error: '' };
		this.animationFrame = null;
	}

	componentDidMount() {
		const canvas = this.canvasRef.current;
		const ctx = canvas.getContext('2d');
		if (!ctx) {
			this.setState({ error: 'Your browser could not display the animation.' });
			return;
		}

		let imageLoaded = false;
		this.resizeCanvas = () => {
			canvas.height = window.innerHeight;
			canvas.width = window.innerWidth;
			if (imageLoaded && this.motionPreference.matches) drawFrame();
		};
		this.resizeCanvas();
		window.addEventListener('resize', this.resizeCanvas);

		const playerImage = new Image();
		this.playerImage = playerImage;
		const characterActions = ['up', 'top right', 'right', 'down right', 'down'];
		const numberOfCharacters = 35;
		const characters = [];

		class Character {
			constructor() {
				this.width = 40;
				this.height = 43.875;
				this.frameX = 3;
				this.x = Math.random() * canvas.width - this.width;
				this.y = Math.random() * canvas.height - this.height;
				this.speed = Math.random() * 2 + 3;
				this.minFrame = 0;
				this.action = characterActions[Math.floor(Math.random() * characterActions.length)];
				if (this.action === 'up') {
					this.frameY = 0;
					this.minFrame = 4;
					this.maxFrame = 15;
				} else if (this.action === 'top right') {
					this.frameY = 1;
					this.minFrame = 4;
					this.maxFrame = 14;
				} else if (this.action === 'right') {
					this.frameY = 3;
					this.minFrame = 3;
					this.maxFrame = 13;
				} else if (this.action === 'down right') {
					this.frameY = 4;
					this.minFrame = 4;
					this.maxFrame = 15;
				} else if (this.action === 'down') {
					this.minFrame = 0;
					this.frameY = 6;
					this.maxFrame = 12;
				}
			}

			draw() {
				drawSprite(
					playerImage,
					this.width * this.frameX,
					this.height * this.frameY,
					this.width,
					this.height,
					this.x,
					this.y,
					this.width * 1.5,
					this.height * 1.5
				);

				if (this.frameX < this.maxFrame) this.frameX++;
				else this.frameX = this.minFrame;
			}

			update() {
				if (this.action === 'up') {
					if (this.y < 0 - this.height * 5) {
						this.y = canvas.height + this.height;
						this.x = Math.random() * canvas.width;
						this.speed = Math.random() * 2 + 3;
					} else {
						this.y -= this.speed;
					}
				} else if (this.action === 'top right') {
					if (this.y < 0 - this.height || this.x > canvas.width + this.width) {
						this.y = canvas.height + this.height;
						this.x = Math.random() * canvas.width;
						this.speed = Math.random() * 2 + 3;
					} else {
						this.y -= this.speed;
						this.x += this.speed;
					}
				} else if (this.action === 'right') {
					if (this.x > canvas.width + this.width * 5) {
						this.x = 0 - this.width;
						this.y = Math.random() * canvas.height;
						this.speed = Math.random() * 2 + 3;
					} else {
						this.x += this.speed;
					}
				} else if (this.action === 'down right') {
					if (this.y > canvas.height + this.height || this.x > canvas.width + this.width) {
						this.y = 0 - this.height;
						this.x = Math.random() * canvas.width;
						this.speed = Math.random() * 2 + 3;
					} else {
						this.y += this.speed;
						this.x += this.speed;
					}
				} else if (this.action === 'down') {
					if (this.y > canvas.height + this.height * 5) {
						this.y = 0 - this.height;
						this.x = Math.random() * canvas.width;
						this.speed = Math.random() * 2 + 3;
					} else {
						this.y += this.speed;
					}
				}
			}
		}

		for (let i = 0; i < numberOfCharacters; i++) {
			characters.push(new Character());
		}

		function drawSprite(img, sX, sY, sW, sH, dX, dY, dW, dH) {
			ctx.drawImage(img, sX, sY, sW, sH, dX, dY, dW, dH);
		}

		function drawFrame() {
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			for (let i = 0; i < characters.length; i++) {
				characters[i].draw();
				characters[i].update();
			}
		}

		let lastFrame = 0;
		const animate = (time) => {
			if (time - lastFrame >= 1000 / 20) {
				drawFrame();
				lastFrame = time;
			}
			this.animationFrame = window.requestAnimationFrame(animate);
		};

		this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
		this.updateMotion = () => {
			if (this.animationFrame !== null) window.cancelAnimationFrame(this.animationFrame);
			this.animationFrame = null;
			if (!imageLoaded) return;
			if (this.motionPreference.matches) {
				drawFrame();
			} else {
				lastFrame = 0;
				this.animationFrame = window.requestAnimationFrame(animate);
			}
		};
		this.motionPreference.addEventListener('change', this.updateMotion);
		playerImage.onload = () => {
			imageLoaded = true;
			this.updateMotion();
		};
		playerImage.onerror = () => {
			this.setState({ error: 'The sprite image could not be loaded.' });
		};
		playerImage.src = 'https://i.ibb.co/Ybk7y06/character.png';
	}

	componentWillUnmount() {
		if (this.animationFrame !== null) window.cancelAnimationFrame(this.animationFrame);
		if (this.resizeCanvas) window.removeEventListener('resize', this.resizeCanvas);
		if (this.motionPreference) this.motionPreference.removeEventListener('change', this.updateMotion);
		if (this.playerImage) {
			this.playerImage.onload = null;
			this.playerImage.onerror = null;
		}
	}

	render() {
		return (
			<div>
				<div className="floor" aria-hidden="true"></div>
				<canvas ref={this.canvasRef} role="img" aria-label="Animated characters walking across a stone floor"></canvas>
				{this.state.error && <p className="scene-error" role="alert">{this.state.error}</p>}
			</div>
		);
	}
}

import React from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import './LoopingWords.css'; 

gsap.registerPlugin(TextPlugin);

const wordsData = ["you", "deserve", "the", "best", "in", "vanguard", "store"];

const LoopingWordsHero: React.FC = () => {
    
    useGSAP(() => {
        const textElement = document.querySelector(".ghostwriter-text");
        const cursorElement = document.querySelector(".ghostwriter-cursor");
        if (!textElement || !cursorElement) return;

        // Blinking cursor animation
        gsap.to(cursorElement, {
            opacity: 0,
            repeat: -1,
            yoyo: true,
            duration: 0.5,
            ease: "steps(1)"
        });

        const masterTimeline = gsap.timeline({ repeat: -1, repeatDelay: 1 });

        wordsData.forEach(word => {
            const wordTl = gsap.timeline();
            wordTl.to(textElement, {
                duration: word.length * 0.15, // Speed of typing
                text: word,
                ease: "none"
            })
            .to(textElement, {
                duration: 1.5, // How long the word stays on screen
                text: word // hold
            })
            .to(textElement, {
                duration: word.length * 0.08, // Speed of deletion
                text: "",
                ease: "none"
            }, "+=0.5");

            masterTimeline.add(wordTl);
        });

    }, []);

    return (
        <div className="ghostwriter-wrapper">
           <span className="ghostwriter-text"></span>
           <span className="ghostwriter-cursor">|</span>
        </div>
    );
};

export default LoopingWordsHero;
'use client';

import { useMemo } from 'react';

const CELEBRATION_GIFS = [
  'https://media.giphy.com/media/baeWmilbGbs5UJcv2D/giphy.gif', // PBS KIDS Hero Elementary
  'https://media.giphy.com/media/3CAngja0zBbnvtY7PS/giphy.gif', // Karma's World dance
  'https://media.giphy.com/media/2cect1YgHRmm66yNaN/giphy.gif', // PBS KIDS jump
  'https://media.giphy.com/media/PhZOlU8sdP1vC3FsEi/giphy.gif', // Clifford the Big Red Dog
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbjd1YXYya3diZHllN3FhOWV4NXh1cHJyNWhiZGY1dmF5OWt2YnBvaCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/5xaOcLGvzHxDKjufnLW/giphy.gif', // Daniel Tiger
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYWx0MWF5bXl0emgxb2xweHkwa25mbWY2czVrcDZhcXdiYjN4NWR4NSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ktU8kAKsyIauRSOoZs/giphy.gif', // Khan Academy Kids
  'https://media.giphy.com/media/vcdrvhZWttgvhBOMBG/giphy.gif', // Odd Squad
  'https://media.giphy.com/media/l1KcPUmcTEpaQr6Hm/giphy.gif', // PlayKids carnival
  'https://media.giphy.com/media/Fdy0QiAiqP5nGgD0Ro/giphy.gif', // CBeebies
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcXJuOTlueG51aWcyd3ltYWhhaXQ4ZWFhZHpydTh1dW1qYmxtOW93aSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/vmon3eAOp1WfK/giphy.gif', // Super Simple
  'https://media.giphy.com/media/NB2C9rDD7feltWfk8E/giphy.gif', // Karma's World hip hop
  'https://media.giphy.com/media/xBZ9r5GzPi4I8/giphy.gif',     // Kid President dance
  'https://media.giphy.com/media/xT0xeQwP4Xoo0C7dzG/giphy.gif', // Kids celebrate
  'https://media.giphy.com/media/fiFvwCgUzrb5folh7g/giphy.gif', // Danny Go dance
  'https://media.giphy.com/media/KcDCuzIGDUCPYjQLDQ/giphy.gif', // Happy kid football
  'https://media.giphy.com/media/PklKBQ4bj7XXRHByqs/giphy.gif', // Happy baby
  'https://media.giphy.com/media/EfnDBpYT2ZHFVIS8Av/giphy.gif', // Children's Miracle Network
  'https://media.giphy.com/media/EKhrhtFjk4RqNXLoJC/giphy.gif', // Children dancing
  'https://media.giphy.com/media/6YHTDaYbWsV942MuPk/giphy.gif', // Happy best friends
  'https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExcGR6OGdha3JocDFvNGhwZzViMWw2dnd5enQwNGdldncwMDlsb2p0MSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ZdO4NenDbsQNwUwKDB/giphy.gif', // Happy birthday fun,
  'https://media.giphy.com/media/321xkhg7O6Y0m1lcdn/giphy.gif', // High five celebration
  'https://media.giphy.com/media/29rsFlMw8wLlxOCPH1/giphy.gif', // excited bunny
  'https://media.giphy.com/media/yxPCZWtidAJSIp05Cz/giphy.gif', // excited kids
  'https://media.giphy.com/media/VeZZ7fYx9OlWqiIUBG/giphy.gif', // dancing dinosaurs
  'https://media.giphy.com/media/1gQvkn5uWrHQwQKo7x/giphy.gif', // space celebration
  'https://media.giphy.com/media/pOZhp2qiR01OWTQP9p/giphy.gif', // excited dance
  'https://media.giphy.com/media/duHjCVBZaPskArd7ye/giphy.gif', // teen titans
  'https://media.giphy.com/media/bOXnd3kig533u93OND/giphy.gif', // cute cat confetti
  'https://media.giphy.com/media/l0unkiodQqmA3lPO5e/giphy.gif', // cute dog high five
  'https://media.giphy.com/media/53hmPSFgwHPNs3I8wN/giphy.gif', // wrack it ralph
  'https://media.giphy.com/media/9xt1MUZqkneFiWrAAD/giphy.gif', // glittering trophy
  'https://media.giphy.com/media/SjMRh52e2VMM36QBta/giphy.gif', // cat trophy
  'https://media.giphy.com/media/c1AfqKTvATepFDTpnY/giphy.gif', // emoji
  'https://media.giphy.com/media/n97u3ljAeSCGabdFeP/giphy.gif'
];

export default function CelebrationGif() {
  // Pick one randomly on every mount (i.e. every time the finish screen appears)
  const gif = useMemo(
    () => CELEBRATION_GIFS[Math.floor(Math.random() * CELEBRATION_GIFS.length)],
    []
  );

  return (
    <img
      id="celebration-gif"
      src={gif}
      alt="Celebration"
      style={{
        width: '200px',
        height: '200px',
        objectFit: 'cover',
        borderRadius: '16px',
        margin: '0 auto 1rem',
        display: 'block',
      }}
    />
  );
}
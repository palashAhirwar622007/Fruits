import Card from "./Card";
export const Cards = () => {
  // const handleHover = (event: React.MouseEvent<HTMLDivElement>) => {
  //   const rect = event.currentTarget.getBoundingClientRect();
  //   const centerX = rect.left + rect.width / 2;
  //   const centerY = rect.top + rect.height / 2;

  //   const mouseX = event.clientX;
  //   const mouseY = event.clientY;

  //   const dx = mouseX - centerX;
  //   const dy = mouseY - centerY;
  // };

  const SAMPLE_CARDS = [
    { name: "Alphonso Mango", color: "#FF9F1C" },
    { name: "Red Dragon Fruit", color: "#FF2A85" },
    { name: "Nagpur Mandarin", color: "#FF6B1A" },
    { name: "Ruby Pomegranate", color: "#E63946" },
    { name: "Alphonso Gold", color: "#F4A261" },
  ];

  return (
    <div className="grid grid-cols-5 grid-rows-5 gap-5">
      {SAMPLE_CARDS.map((item, index) => (
        <Card key={index} accentColor={item.color}>
          <span className="font-mono text-xs uppercase tracking-widest opacity-60">
            0{index + 1}
          </span>
          <h3 className="font-serif text-2xl mt-2">{item.name}</h3>
        </Card>
      ))}
    </div>
  );
};
export default Cards;

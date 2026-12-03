import { fetchAllFruits } from "../services/fruitApi";
import { useEffect, useState } from "react";
import Card from "./test/Card";
import type { FruitData } from "../data/fruits";
import mangoFallback from "../assets/fruitImages/mango.png";

interface FruititionaryProps {
    setFruit?: (fruit: FruitData) => void;
}

export const Fruititionary = ({ setFruit }: FruititionaryProps) => {
    const [fruits, setFruits] = useState<FruitData[]>([]);

    useEffect(() => {
        fetchAllFruits().then(({ fruits }) => setFruits(fruits));
    }, []);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {fruits.map((fruit, index) => (
                <Card
                    key={fruit.id}
                    accentColor={fruit.palette.primary}
                    secondaryColor={fruit.palette.secondary}
                    hoverShadowColor={fruit.palette.accent}
                    onClick={() => setFruit?.(fruit)}
                >
                    <span className="font-mono text-xs uppercase tracking-widest opacity-60">
                        0{index + 1} • {fruit.telemetry.brix}
                    </span>
                    <h3 className="font-serif text-3xl mt-2">{fruit.name}</h3>
                    <div className="flex items-center justify-between gap-4 mt-3">
                        <p className="font-mono text-xs italic opacity-70 leading-relaxed flex-1">
                            {fruit.botanicalName}
                        </p>
                        <div className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                            <img
                                src={fruit.imageUrl}
                                alt={fruit.name}
                                onError={(e) => {
                                    const target =
                                        e.currentTarget as HTMLImageElement;
                                    if (target.src !== mangoFallback) {
                                        target.src = mangoFallback;
                                    }
                                }}
                                className="w-full h-full object-contain filter drop-shadow-md select-none group-hover:scale-110 transition-transform duration-300"
                            />
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
};

export default Fruititionary;

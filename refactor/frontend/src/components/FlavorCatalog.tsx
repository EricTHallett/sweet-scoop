import FlavorItem from "./FlavorItem";
import type { Flavor } from "../types";

interface FlavorCatalogProps {
	flavors: Flavor[];
	onAdd: (flavor: Flavor) => void;
}

function FlavorCatalog({ flavors, onAdd }: FlavorCatalogProps) {
	return (
		<div className="flavor-grid">
			{flavors.map((flavor) => (
				<FlavorItem
				key={flavor.id}
				flavor={flavor}
				onAdd={onAdd}
				/>
			))}
		</div>
	);
}

export default FlavorCatalog;
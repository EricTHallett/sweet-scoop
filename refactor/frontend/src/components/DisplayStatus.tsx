interface DisplayStatusProps {
	type: string;
	message: string;
}

function DisplayStatus({ type, message }: DisplayStatusProps) {
	const style = {
		color: type === "success" ? "green" : "red",
		marginTop: "10px",
	};

	return <div style={style}>{message}</div>;
}

export default DisplayStatus;
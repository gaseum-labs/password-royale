export const newRandomSnowflake = (): string => {
	const timestamp = BigInt(Date.now());
	const worker = BigInt(Math.floor(Math.random() * (1 << 22)));
	const snowflake = (timestamp << 22n) | worker;
	return snowflake.toString();
};

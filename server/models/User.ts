import { model, models, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
	{
		email: { type: String, required: true, unique: true, lowercase: true, trim: true },
		passwordHash: { type: String, required: true, select: false },
		role: { type: String, enum: ["user", "admin"], default: "user", required: true },
	},
	{ timestamps: true },
);

export type UserDocument = InferSchemaType<typeof userSchema>;
export default models.User || model("User", userSchema);

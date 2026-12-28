import { model, models, Schema } from "mongoose";

const productSchema = new Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 120 },
		description: { type: String, required: true, trim: true, maxlength: 4000 },
		price: { type: Number, required: true, min: 0 },
		discount: { type: Number, default: 0, min: 0, max: 100 },
		imageUrl: { type: String, default: "", trim: true },
		category: { type: String, default: "General", trim: true, maxlength: 80 },
		stock: { type: Number, default: 0, min: 0, validate: Number.isInteger },
	},
	{ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

productSchema.virtual("finalPrice").get(function () {
	return Math.round(this.price * (1 - this.discount / 100) * 100) / 100;
});

productSchema.index({ name: "text", description: "text", category: "text" });
export default models.Product || model("Product", productSchema);

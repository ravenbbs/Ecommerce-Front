import {mongooseConnect} from "@/lib/mongoose";
import {getServerSession} from "next-auth";
import {authOptions} from "@/pages/api/auth/[...nextauth]";
import {Order} from "@/models/Order";

export default async function handle(req, res) {
  await mongooseConnect();
  const session = await getServerSession(req, res, authOptions);
  const user = session?.user;
  if (!user?.email) {
    return res.status(401).json({message:'Inicia sesión'});
  }
  res.json(
    await Order.find({userEmail:user.email})
  );
}
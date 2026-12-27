import {mongooseConnect} from "@/lib/mongoose";
import {getServerSession} from "next-auth";
import {authOptions} from "@/pages/api/auth/[...nextauth]";
import {Address} from "@/models/Address";

export default async function handle(req, res) {
  await mongooseConnect();
  const session = await getServerSession(req, res, authOptions);
  const user = session?.user;
  if (!user?.email) {
    return res.status(401).json({message:'Inicia sesión'});
  }

  if (req.method === 'PUT') {
    const address = await Address.findOne({userEmail:user.email});
    if (address) {
      res.json(await Address.findByIdAndUpdate(address._id, {...req.body, userEmail:user.email}));
    } else {
      res.json(await Address.create({...req.body, userEmail:user.email}));
    }
  }
  if (req.method === 'GET') {
    const address = await Address.findOne({userEmail:user.email});
    res.json(address);
  }
}
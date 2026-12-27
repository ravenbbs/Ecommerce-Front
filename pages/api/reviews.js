import {mongooseConnect} from "@/lib/mongoose";
import {getServerSession} from "next-auth";
import {authOptions} from "@/pages/api/auth/[...nextauth]";
import {Review} from "@/models/Review";

// Las reseñas antiguas guardaron el correo del cliente: no se muestra entero
function publicAuthor(autor) {
  return autor?.includes('@') ? autor.slice(0, 2) + '***' : autor;
}

export default async function handle(req, res) {
  await mongooseConnect();

  if (req.method === 'POST') {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({message:'Inicia sesión para opinar'});
    }
    const {title,description,stars,product} = req.body;
    const autor = session.user.name || publicAuthor(session.user.email);
    return res.json(await Review.create({autor,title,description,stars,product}));
  }

  if (req.method === 'GET') {
    const {product} = req.query;
    const reviews = await Review.find({product}, null, {sort:{createdAt:-1}}).lean();
    return res.json(reviews.map(review => ({...review, autor: publicAuthor(review.autor)})));
  }

  res.status(405).end();
}
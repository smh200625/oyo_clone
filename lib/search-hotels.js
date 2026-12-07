import connectDB from "@/lib/mongodb";
import Hotel from "@/lib/models/Hotel";

export async function searchHotels({ filter, sort, page, nights, rooms, checkIn, checkOut }) {
  await connectDB();
  const size = 12;
  if (nights) {
    const dates = Array.from({length:nights},(_,i)=>new Date(Date.parse(checkIn)+i*86400000));
    const pipeline = [
      {$match:filter},
      {$lookup:{from:"bookings",localField:"_id",foreignField:"hotel",as:"reservations",pipeline:[
        {$match:{checkIn:{$lt:new Date(checkOut)},checkOut:{$gt:new Date(checkIn)},$or:[
          {status:"confirmed"},{status:"pending",holdUntil:{$gt:new Date()}},{status:"pending",holdUntil:{$exists:false}}
        ]}},
        {$project:{checkIn:1,checkOut:1,rooms:1,roomCategory:1}}
      ]}},
      {$set:{availableRooms:{$min:{$map:{input:dates,as:"day",in:{$subtract:[{$ifNull:["$inventory",4]},{$sum:{$map:{
        input:"$reservations",as:"b",in:{$cond:[{$and:[{$lte:["$$b.checkIn","$$day"]},{$gt:["$$b.checkOut","$$day"]},
        {$eq:[{$ifNull:["$$b.roomCategory","Classic"]},"Classic"]}]},{$ifNull:["$$b.rooms",1]},0]}
      }}}]}}}}}},
      {$match:{availableRooms:{$gte:rooms}}},
      {$unset:["reservations","audit"]},
      {$facet:{hotels:[{$sort:sort},{$skip:(page-1)*size},{$limit:size}],total:[{$count:"n"}]}}
    ];
    const [result]=await Hotel.aggregate(pipeline);
    const count=result.total[0]?.n||0;
    return {count,hotels:result.hotels,page,pages:Math.ceil(count/size)};
  }
  const [count, hotels] = await Promise.all([
    Hotel.countDocuments(filter),
    Hotel.find(filter).sort(sort).skip((page - 1) * size).limit(size).lean(),
  ]);
  return { count, hotels, page, pages: Math.ceil(count / size) };
}

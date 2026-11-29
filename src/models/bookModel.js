import bookSchema from "./bookSchema.js";

export const addBook = (book) => {
  return bookSchema.insertMany(book);
};
//optionally filter by id (or other fields) while still supporting "get all"
export const getAllBooks = (filter = {}) => {
  return bookSchema.find(filter).sort({ createdAt: -1 });
};

export const deleteBooks = (_ids) => {
  //return bookSchema.deleteMany({ _id: { $in: _ids } });
  return bookSchema.findByIdAndDelete(_ids);
};

export const updateBooks = (id, obj) => {
  return bookSchema.updateOne(
    { _id: id }, // Filter by ID
    { $set: obj }, // Fields to update
  );
};
export const updateManyBooks = (ids, obj) => {
  return bookSchema.updateMany(
    { _id: { $in: ids } }, // Filter by ID
    { $set: obj }, // Fields to update
  );
};

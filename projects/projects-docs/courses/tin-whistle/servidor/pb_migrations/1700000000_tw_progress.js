/// <reference path="../pb_data/types.d.ts" />
// Cria a coleção que guarda o progresso: um registro por pessoa, só ela lê e grava.
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  const col = new Collection({
    type: "base",
    name: "tw_progress",
    listRule: "owner = @request.auth.id",
    viewRule: "owner = @request.auth.id",
    createRule: "@request.auth.id != '' && @request.body.owner = @request.auth.id",
    updateRule: "owner = @request.auth.id && @request.body.owner:isset = false",
    deleteRule: "owner = @request.auth.id",
    fields: [
      { type: "relation", name: "owner", required: true, maxSelect: 1, collectionId: users.id, cascadeDelete: true },
      { type: "json", name: "data", maxSize: 2000000 },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_tw_progress_owner ON tw_progress (owner)"],
  });
  app.save(col);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("tw_progress"));
});

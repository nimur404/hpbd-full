import MessageRouteResolver from "@/components/messages/MessageRouteResolver";

export default async function MessageThreadRoute({ params }) {
  const { conversationId } = await params;
  return <MessageRouteResolver id={conversationId} />;
}

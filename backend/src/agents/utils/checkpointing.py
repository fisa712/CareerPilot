from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:

    await checkpointer.setup()

    graph = builder.compile(checkpointer=checkpointer)

    response = await graph.ainvoke(
        {
            "messages": [
                {"role": "user", "content": "Hello"}
            ]
        },
        config={
            "configurable": {
                "thread_id": "user_123"
            }
        }
    )
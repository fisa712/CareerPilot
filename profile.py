from connection import connect_to_mongodb


async def create_user_profile():
    db = await connect_to_mongodb()
    get_user_profile = await db.get_user_profile()
